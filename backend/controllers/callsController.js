const db = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

const callsController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, user_id, status, call_type } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (user_id) {
        where[Op.or] = [
          { caller_id: user_id },
          { receiver_id: user_id }
        ];
      }
      if (status) where.status = status;
      if (call_type) where.call_type = call_type;

      const { count, rows: calls } = await db.Call.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.User,
            as: 'caller',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'receiver',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          calls,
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
        message: 'Failed to fetch calls',
        error: error.message
      });
    }
  },

  async getMyCalls(req, res) {
    try {
      const calls = await db.Call.findAll({
        where: {
          company_id: req.companyId,
          [Op.or]: [
            { caller_id: req.user.id },
            { receiver_id: req.user.id }
          ]
        },
        include: [
          {
            model: db.User,
            as: 'caller',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'receiver',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ],
        order: [['created_at', 'DESC']],
        limit: 50
      });

      res.json({
        success: true,
        data: { calls }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch calls',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const call = await db.Call.findOne({
        where: {
          id,
          company_id: req.companyId,
          [Op.or]: [
            { caller_id: req.user.id },
            { receiver_id: req.user.id }
          ]
        },
        include: [
          {
            model: db.User,
            as: 'caller',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'receiver',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          }
        ]
      });

      if (!call) {
        return res.status(404).json({
          success: false,
          message: 'Call not found'
        });
      }

      res.json({
        success: true,
        data: { call }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch call',
        error: error.message
      });
    }
  },

  async initiate(req, res) {
    try {
      const { receiver_id, call_type = 'audio', is_group = false } = req.body;

      if (!receiver_id && !is_group) {
        return res.status(400).json({
          success: false,
          message: 'receiver_id required for one-to-one calls'
        });
      }

      const roomId = uuidv4();

      const call = await db.Call.create({
        company_id: req.companyId,
        caller_id: req.user.id,
        receiver_id: is_group ? null : receiver_id,
        call_type,
        is_group,
        room_id: roomId,
        status: 'initiated'
      });

      // Emit socket event
      if (global.io) {
        if (is_group) {
          // Group call logic
          global.io.emit('incoming_call', {
            call: {
              ...call.toJSON(),
              caller: {
                id: req.user.id,
                first_name: req.user.first_name,
                last_name: req.user.last_name,
                avatar: req.user.avatar
              }
            }
          });
        } else {
          global.io.to(`user_${receiver_id}`).emit('incoming_call', {
            call: {
              ...call.toJSON(),
              caller: {
                id: req.user.id,
                first_name: req.user.first_name,
                last_name: req.user.last_name,
                avatar: req.user.avatar
              }
            }
          });
        }
      }

      res.status(201).json({
        success: true,
        data: {
          call,
          room_id: roomId
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to initiate call',
        error: error.message
      });
    }
  },

  async endCall(req, res) {
    try {
      const { id } = req.params;

      const call = await db.Call.findOne({
        where: {
          id,
          company_id: req.companyId,
          [Op.or]: [
            { caller_id: req.user.id },
            { receiver_id: req.user.id }
          ]
        }
      });

      if (!call) {
        return res.status(404).json({
          success: false,
          message: 'Call not found'
        });
      }

      if (call.status === 'completed' || call.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Call already ended'
        });
      }

      call.status = 'completed';
      call.ended_at = new Date();

      if (call.started_at) {
        const duration = Math.floor((call.ended_at - call.started_at) / 1000);
        call.duration = duration;
      }

      await call.save();

      // Emit socket event
      if (global.io) {
        global.io.to(`room_${call.room_id}`).emit('call_ended', {
          call_id: call.id
        });
      }

      res.json({
        success: true,
        data: { call }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to end call',
        error: error.message
      });
    }
  }
};

module.exports = callsController;

