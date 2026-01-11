const db = require('../models');
const { Op } = require('sequelize');

const attendanceController = {
  async checkIn(req, res) {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Check if already checked in today
      const existing = await db.Attendance.findOne({
        where: {
          user_id: req.user.id,
          date: today,
          company_id: req.companyId
        }
      });

      if (existing && existing.check_in) {
        return res.status(400).json({
          success: false,
          message: 'Already checked in today'
        });
      }

      const attendance = existing || await db.Attendance.create({
        company_id: req.companyId,
        user_id: req.user.id,
        date: today,
        status: 'present'
      });

      attendance.check_in = new Date();
      attendance.status = 'present';
      if (req.body.location) {
        attendance.location = req.body.location;
      }
      await attendance.save();

      res.json({
        success: true,
        data: { attendance }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to check in',
        error: error.message
      });
    }
  },

  async checkOut(req, res) {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const attendance = await db.Attendance.findOne({
        where: {
          user_id: req.user.id,
          date: today,
          company_id: req.companyId
        }
      });

      if (!attendance || !attendance.check_in) {
        return res.status(400).json({
          success: false,
          message: 'Please check in first'
        });
      }

      if (attendance.check_out) {
        return res.status(400).json({
          success: false,
          message: 'Already checked out today'
        });
      }

      attendance.check_out = new Date();
      
      // Calculate work duration
      const checkInTime = new Date(attendance.check_in);
      const checkOutTime = new Date(attendance.check_out);
      const durationMs = checkOutTime - checkInTime;
      const durationMinutes = Math.floor(durationMs / 60000);
      
      attendance.work_duration = durationMinutes - (attendance.break_duration || 0);
      await attendance.save();

      res.json({
        success: true,
        data: { attendance }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to check out',
        error: error.message
      });
    }
  },

  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, user_id, start_date, end_date } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (user_id) where.user_id = user_id;
      if (start_date && end_date) {
        where.date = { [Op.between]: [start_date, end_date] };
      }

      const { count, rows: attendances } = await db.Attendance.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email', 'employee_id']
          }
        ],
        order: [['date', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          attendances,
          pagination: {
            total: count,
            page: parseInt(page),
            limit: parseInt(limit),
            pages: Math.ceil(count / limit)
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch attendance',
        error: error.message
      });
    }
  },

  async getMyAttendance(req, res) {
    try {
      const { start_date, end_date } = req.query;

      const where = {
        company_id: req.companyId,
        user_id: req.user.id
      };

      if (start_date && end_date) {
        where.date = { [Op.between]: [start_date, end_date] };
      }

      const attendances = await db.Attendance.findAll({
        where,
        order: [['date', 'DESC']]
      });

      res.json({
        success: true,
        data: { attendances }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch attendance',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const attendance = await db.Attendance.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.User,
            as: 'user',
            attributes: ['id', 'first_name', 'last_name', 'email']
          }
        ]
      });

      if (!attendance) {
        return res.status(404).json({
          success: false,
          message: 'Attendance record not found'
        });
      }

      res.json({
        success: true,
        data: { attendance }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch attendance',
        error: error.message
      });
    }
  }
};

module.exports = attendanceController;

