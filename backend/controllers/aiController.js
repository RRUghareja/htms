const aiService = require('../services/aiService');
const db = require('../models');

const aiController = {
  async chat(req, res) {
    try {
      const { message, context = {} } = req.body;

      if (!message) {
        return res.status(400).json({
          success: false,
          message: 'Message is required'
        });
      }

      const result = await aiService.chatWithHR(
        req.companyId,
        req.user.id,
        message,
        {
          ...context,
          user: {
            id: req.user.id,
            name: `${req.user.first_name} ${req.user.last_name}`,
            roles: req.user.roles.map(r => r.code)
          }
        }
      );

      if (result.success) {
        res.json({
          success: true,
          data: {
            response: result.response,
            logId: result.logId
          }
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'AI service error',
          error: result.error
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to process chat',
        error: error.message
      });
    }
  },

  async summarizeMeeting(req, res) {
    try {
      const { meetingId } = req.params;
      const { transcription } = req.body;

      if (!transcription) {
        return res.status(400).json({
          success: false,
          message: 'Transcription is required'
        });
      }

      const result = await aiService.summarizeMeeting(meetingId, transcription);

      if (result.success) {
        res.json({
          success: true,
          data: {
            summary: result.summary,
            logId: result.logId
          }
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'AI service error',
          error: result.error
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to summarize meeting',
        error: error.message
      });
    }
  },

  async getLogs(req, res) {
    try {
      const { page = 1, limit = 20, ai_type } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (ai_type) where.ai_type = ai_type;

      const { count, rows: logs } = await db.AILog.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          logs,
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
        message: 'Failed to fetch logs',
        error: error.message
      });
    }
  }
};

module.exports = aiController;

