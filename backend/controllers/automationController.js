const automationService = require('../services/automationService');
const db = require('../models');

const automationController = {
  async triggerWorkflow(req, res) {
    try {
      const { workflowName } = req.params;
      const triggerData = req.body;

      const result = await automationService.triggerWorkflow(
        req.companyId,
        workflowName,
        triggerData
      );

      if (result.success) {
        res.json({
          success: true,
          data: result.data,
          logId: result.logId
        });
      } else {
        res.status(500).json({
          success: false,
          message: 'Workflow trigger failed',
          error: result.error
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to trigger workflow',
        error: error.message
      });
    }
  },

  async getLogs(req, res) {
    try {
      const { page = 1, limit = 20, workflow_name, status } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (workflow_name) where.workflow_name = workflow_name;
      if (status) where.status = status;

      const { count, rows: logs } = await db.WorkflowLog.findAndCountAll({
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
  },

  async getLogById(req, res) {
    try {
      const { id } = req.params;

      const log = await db.WorkflowLog.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!log) {
        return res.status(404).json({
          success: false,
          message: 'Log not found'
        });
      }

      res.json({
        success: true,
        data: { log }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch log',
        error: error.message
      });
    }
  }
};

module.exports = automationController;

