const axios = require('axios');
const db = require('../models');
const { OpenAI } = require('openai');

class AIService {
  constructor() {
    this.openai = process.env.OPENAI_API_KEY ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    }) : null;
  }

  /**
   * Parse resume using AI
   */
  async parseResume(resumeText, fileType = 'pdf') {
    const startTime = Date.now();
    let logEntry;

    try {
      // Create log entry
      logEntry = await db.AILog.create({
        ai_type: 'resume_parsing',
        status: 'processing',
        request_data: { fileType, textLength: resumeText.length }
      });

      const prompt = `Extract the following information from this resume in JSON format:
{
  "name": "Full name",
  "email": "Email address",
  "phone": "Phone number",
  "skills": ["skill1", "skill2", ...],
  "experience_years": number,
  "current_position": "Current job title",
  "current_company": "Current company name",
  "education": [
    {
      "degree": "Degree name",
      "institution": "Institution name",
      "year": "Graduation year"
    }
  ],
  "experience": [
    {
      "title": "Job title",
      "company": "Company name",
      "duration": "Duration",
      "description": "Job description"
    }
  ]
}

Resume text:
${resumeText.substring(0, 8000)}`;

      let parsedData;
      let tokensUsed = 0;

      if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: 'You are an expert at parsing resumes. Extract structured data from resumes.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        });

        parsedData = JSON.parse(response.choices[0].message.content);
        tokensUsed = response.usage.total_tokens;
      } else {
        // Fallback to external AI service
        const response = await axios.post(process.env.AI_SERVICE_URL + '/parse-resume', {
          text: resumeText,
          fileType
        });
        parsedData = response.data;
      }

      const processingTime = Date.now() - startTime;

      // Update log
      await logEntry.update({
        status: 'completed',
        response_data: parsedData,
        tokens_used: tokensUsed,
        processing_time: processingTime
      });

      return {
        success: true,
        data: parsedData,
        logId: logEntry.id
      };
    } catch (error) {
      console.error('AI Resume Parsing Error:', error);
      
      if (logEntry) {
        await logEntry.update({
          status: 'failed',
          error_message: error.message
        });
      }

      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Generate HR chatbot response
   */
  async chatWithHR(companyId, userId, message, context = {}) {
    const startTime = Date.now();
    let logEntry;

    try {
      logEntry = await db.AILog.create({
        company_id: companyId,
        user_id: userId,
        ai_type: 'hr_chatbot',
        status: 'processing',
        request_data: { message, context }
      });

      // Get company rules for context
      const rulesEngine = require('./rulesEngine');
      const rules = await rulesEngine.getAllRules(companyId);

      const systemPrompt = `You are an AI HR Assistant for a company. Help employees with HR-related questions.
Company Rules Context:
${JSON.stringify(rules, null, 2)}

User Context:
${JSON.stringify(context, null, 2)}

Provide helpful, accurate, and professional responses. If you don't know something, say so.`;

      let response;
      let tokensUsed = 0;

      if (this.openai) {
        const aiResponse = await this.openai.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: message }
          ],
          temperature: 0.7
        });

        response = aiResponse.choices[0].message.content;
        tokensUsed = aiResponse.usage.total_tokens;
      } else {
        const aiResponse = await axios.post(process.env.AI_SERVICE_URL + '/chat', {
          message,
          context: { rules, ...context }
        });
        response = aiResponse.data.response;
      }

      const processingTime = Date.now() - startTime;

      await logEntry.update({
        status: 'completed',
        response_data: { response },
        tokens_used: tokensUsed,
        processing_time: processingTime
      });

      return {
        success: true,
        response,
        logId: logEntry.id
      };
    } catch (error) {
      console.error('AI Chat Error:', error);
      
      if (logEntry) {
        await logEntry.update({
          status: 'failed',
          error_message: error.message
        });
      }

      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Summarize meeting transcription
   */
  async summarizeMeeting(meetingId, transcription) {
    const startTime = Date.now();
    let logEntry;

    try {
      const meeting = await db.Meeting.findByPk(meetingId);
      if (!meeting) {
        throw new Error('Meeting not found');
      }

      logEntry = await db.AILog.create({
        company_id: meeting.company_id,
        ai_type: 'meeting_assistant',
        status: 'processing',
        request_data: { meetingId, transcriptionLength: transcription.length }
      });

      const prompt = `Summarize this meeting transcription. Extract:
1. Key points discussed
2. Action items with assignees (if mentioned)
3. Decisions made
4. Next steps

Format as JSON:
{
  "summary": "Brief summary",
  "key_points": ["point1", "point2", ...],
  "action_items": [
    {
      "item": "Action description",
      "assignee": "Name or 'TBD'",
      "due_date": "Date or null"
    }
  ],
  "decisions": ["decision1", "decision2", ...]
}

Transcription:
${transcription}`;

      let summaryData;
      let tokensUsed = 0;

      if (this.openai) {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [
            { role: 'system', content: 'You are an expert at summarizing meetings and extracting action items.' },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3,
          response_format: { type: 'json_object' }
        });

        summaryData = JSON.parse(response.choices[0].message.content);
        tokensUsed = response.usage.total_tokens;
      } else {
        const aiResponse = await axios.post(process.env.AI_SERVICE_URL + '/summarize-meeting', {
          transcription
        });
        summaryData = aiResponse.data;
      }

      // Save meeting summary
      const meetingSummary = await db.MeetingSummary.create({
        meeting_id: meetingId,
        transcription,
        summary: summaryData.summary,
        key_points: summaryData.key_points || [],
        action_items: summaryData.action_items || [],
        status: 'completed'
      });

      const processingTime = Date.now() - startTime;

      await logEntry.update({
        status: 'completed',
        response_data: summaryData,
        tokens_used: tokensUsed,
        processing_time: processingTime
      });

      return {
        success: true,
        summary: meetingSummary,
        logId: logEntry.id
      };
    } catch (error) {
      console.error('AI Meeting Summary Error:', error);
      
      if (logEntry) {
        await logEntry.update({
          status: 'failed',
          error_message: error.message
        });
      }

      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new AIService();

