const db = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const automationService = require('../services/automationService');

const meetingsController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, status, meeting_type } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (status) where.status = status;
      if (meeting_type) where.meeting_type = meeting_type;

      const { count, rows: meetings } = await db.Meeting.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.User,
            as: 'organizer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'participants',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'],
            through: { attributes: [] }
          }
        ],
        order: [['scheduled_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          meetings,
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
        message: 'Failed to fetch meetings',
        error: error.message
      });
    }
  },

  async getMyMeetings(req, res) {
    try {
      const meetings = await db.Meeting.findAll({
        where: {
          company_id: req.companyId,
          [Op.or]: [
            { organizer_id: req.user.id },
            { '$participants.id$': req.user.id }
          ]
        },
        include: [
          {
            model: db.User,
            as: 'organizer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'participants',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'],
            through: { attributes: [] }
          }
        ],
        order: [['scheduled_at', 'DESC']]
      });

      res.json({
        success: true,
        data: { meetings }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch meetings',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const meeting = await db.Meeting.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.User,
            as: 'organizer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'participants',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'],
            through: { attributes: [] }
          },
          {
            model: db.MeetingSummary,
            as: 'summaries',
            limit: 1,
            order: [['created_at', 'DESC']]
          }
        ]
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found'
        });
      }

      res.json({
        success: true,
        data: { meeting }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch meeting',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const {
        title,
        description,
        meeting_type = 'instant',
        scheduled_at,
        duration = 60,
        participant_ids = [],
        settings = {}
      } = req.body;

      const roomId = uuidv4();
      const meetingUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/meeting/${roomId}`;

      const meeting = await db.Meeting.create({
        company_id: req.companyId,
        organizer_id: req.user.id,
        title,
        description,
        meeting_type,
        scheduled_at: meeting_type === 'scheduled' ? scheduled_at : new Date(),
        duration,
        room_id: roomId,
        meeting_url: meetingUrl,
        settings: {
          recording_enabled: settings.recording_enabled || false,
          ai_assistant_enabled: settings.ai_assistant_enabled || false,
          screen_sharing_enabled: settings.screen_sharing_enabled !== false
        },
        status: meeting_type === 'instant' ? 'ongoing' : 'scheduled'
      });

      // Add participants
      if (participant_ids.length > 0) {
        const participants = await db.User.findAll({
          where: {
            id: participant_ids,
            company_id: req.companyId
          }
        });
        await meeting.setParticipants(participants);
      }

      // Add organizer as participant
      await meeting.addParticipant(req.user);

      // Trigger reminder if scheduled
      if (meeting_type === 'scheduled') {
        await automationService.triggerMeetingReminder(req.companyId, meeting.id);
      }

      const meetingWithDetails = await db.Meeting.findByPk(meeting.id, {
        include: [
          {
            model: db.User,
            as: 'organizer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'participants',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'],
            through: { attributes: [] }
          }
        ]
      });

      res.status(201).json({
        success: true,
        data: { meeting: meetingWithDetails }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create meeting',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const {
        title,
        description,
        scheduled_at,
        duration,
        participant_ids,
        settings
      } = req.body;

      const meeting = await db.Meeting.findOne({
        where: {
          id,
          company_id: req.companyId,
          organizer_id: req.user.id
        }
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found or you are not the organizer'
        });
      }

      if (meeting.status === 'completed' || meeting.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Cannot update completed or cancelled meeting'
        });
      }

      if (title) meeting.title = title;
      if (description) meeting.description = description;
      if (scheduled_at) meeting.scheduled_at = scheduled_at;
      if (duration) meeting.duration = duration;
      if (settings) meeting.settings = { ...meeting.settings, ...settings };

      await meeting.save();

      // Update participants
      if (participant_ids) {
        const participants = await db.User.findAll({
          where: {
            id: participant_ids,
            company_id: req.companyId
          }
        });
        await meeting.setParticipants(participants);
        await meeting.addParticipant(req.user); // Ensure organizer is participant
      }

      const updatedMeeting = await db.Meeting.findByPk(meeting.id, {
        include: [
          {
            model: db.User,
            as: 'organizer',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar']
          },
          {
            model: db.User,
            as: 'participants',
            attributes: ['id', 'first_name', 'last_name', 'email', 'avatar'],
            through: { attributes: [] }
          }
        ]
      });

      res.json({
        success: true,
        data: { meeting: updatedMeeting }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update meeting',
        error: error.message
      });
    }
  },

  async start(req, res) {
    try {
      const { id } = req.params;

      const meeting = await db.Meeting.findOne({
        where: {
          id,
          company_id: req.companyId
        }
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found'
        });
      }

      if (meeting.status === 'ongoing') {
        return res.status(400).json({
          success: false,
          message: 'Meeting already started'
        });
      }

      meeting.status = 'ongoing';
      meeting.started_at = new Date();
      await meeting.save();

      // Emit socket event
      if (global.io) {
        global.io.to(`room_${meeting.room_id}`).emit('meeting_started', {
          meeting_id: meeting.id
        });
      }

      res.json({
        success: true,
        data: { meeting }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to start meeting',
        error: error.message
      });
    }
  },

  async end(req, res) {
    try {
      const { id } = req.params;

      const meeting = await db.Meeting.findOne({
        where: {
          id,
          company_id: req.companyId,
          [Op.or]: [
            { organizer_id: req.user.id },
            { '$participants.id$': req.user.id }
          ]
        }
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found'
        });
      }

      if (meeting.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Meeting already ended'
        });
      }

      meeting.status = 'completed';
      meeting.ended_at = new Date();

      if (meeting.started_at) {
        const duration = Math.floor((meeting.ended_at - meeting.started_at) / 60000);
        meeting.duration = duration;
      }

      await meeting.save();

      // Emit socket event
      if (global.io) {
        global.io.to(`room_${meeting.room_id}`).emit('meeting_ended', {
          meeting_id: meeting.id
        });
      }

      res.json({
        success: true,
        data: { meeting }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to end meeting',
        error: error.message
      });
    }
  },

  async addParticipants(req, res) {
    try {
      const { id } = req.params;
      const { participant_ids } = req.body;

      const meeting = await db.Meeting.findOne({
        where: {
          id,
          company_id: req.companyId
        }
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found'
        });
      }

      const participants = await db.User.findAll({
        where: {
          id: participant_ids,
          company_id: req.companyId
        }
      });

      await meeting.addParticipants(participants);

      res.json({
        success: true,
        message: 'Participants added successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to add participants',
        error: error.message
      });
    }
  },

  async getSummary(req, res) {
    try {
      const { id } = req.params;

      const meeting = await db.Meeting.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!meeting) {
        return res.status(404).json({
          success: false,
          message: 'Meeting not found'
        });
      }

      const summary = await db.MeetingSummary.findOne({
        where: { meeting_id: id },
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: { summary }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch summary',
        error: error.message
      });
    }
  }
};

module.exports = meetingsController;

