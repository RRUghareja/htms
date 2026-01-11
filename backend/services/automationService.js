const axios = require('axios');
const db = require('../models');

class AutomationService {
  /**
   * Trigger n8n workflow via webhook
   */
  async triggerWorkflow(companyId, workflowName, triggerData) {
    try {
      const webhookUrl = `${process.env.N8N_WEBHOOK_URL}/${workflowName}`;
      
      // Create workflow log
      const logEntry = await db.WorkflowLog.create({
        company_id: companyId,
        workflow_name: workflowName,
        trigger_type: 'webhook',
        trigger_data: triggerData,
        status: 'pending'
      });

      const startTime = Date.now();

      try {
        const response = await axios.post(webhookUrl, {
          ...triggerData,
          company_id: companyId,
          workflow_log_id: logEntry.id
        }, {
          headers: {
            'X-API-Key': process.env.N8N_API_KEY,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        });

        const executionTime = Date.now() - startTime;

        await logEntry.update({
          status: 'completed',
          result_data: response.data,
          n8n_execution_id: response.data?.executionId || null,
          execution_time: executionTime
        });

        return {
          success: true,
          data: response.data,
          logId: logEntry.id
        };
      } catch (error) {
        const executionTime = Date.now() - startTime;

        await logEntry.update({
          status: 'failed',
          error_message: error.message,
          execution_time: executionTime
        });

        throw error;
      }
    } catch (error) {
      console.error('Workflow Trigger Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Trigger resume parsing workflow
   */
  async triggerResumeParsing(companyId, resumeId, fileUrl, fileName) {
    return await this.triggerWorkflow(companyId, 'resume-parsing', {
      resume_id: resumeId,
      file_url: fileUrl,
      file_name: fileName,
      event: 'resume_uploaded'
    });
  }

  /**
   * Trigger onboarding workflow
   */
  async triggerOnboarding(companyId, userId) {
    return await this.triggerWorkflow(companyId, 'employee-onboarding', {
      user_id: userId,
      event: 'employee_created'
    });
  }

  /**
   * Trigger leave approval workflow
   */
  async triggerLeaveApproval(companyId, leaveId, status) {
    return await this.triggerWorkflow(companyId, 'leave-approval', {
      leave_id: leaveId,
      status,
      event: 'leave_status_changed'
    });
  }

  /**
   * Trigger payroll processing
   */
  async triggerPayrollProcessing(companyId, payrollId) {
    return await this.triggerWorkflow(companyId, 'payroll-processing', {
      payroll_id: payrollId,
      event: 'payroll_created'
    });
  }

  /**
   * Trigger meeting reminder
   */
  async triggerMeetingReminder(companyId, meetingId) {
    return await this.triggerWorkflow(companyId, 'meeting-reminder', {
      meeting_id: meetingId,
      event: 'meeting_reminder'
    });
  }
}

module.exports = new AutomationService();

