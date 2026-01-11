const db = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const aiService = require('../services/aiService');
const automationService = require('../services/automationService');

const candidatesController = {
  async getAll(req, res) {
    try {
      const { page = 1, limit = 20, search, status, job_role_id } = req.query;
      const offset = (page - 1) * limit;

      const where = { company_id: req.companyId };
      if (search) {
        where[Op.or] = [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ];
      }
      if (status) where.status = status;
      if (job_role_id) where.job_role_id = job_role_id;

      const { count, rows: candidates } = await db.Candidate.findAndCountAll({
        where,
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: db.Resume,
            as: 'resumes',
            where: { is_active: true },
            required: false
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: {
          candidates,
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
        message: 'Failed to fetch candidates',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const candidate = await db.Candidate.findOne({
        where: { id, company_id: req.companyId },
        include: [
          {
            model: db.Resume,
            as: 'resumes'
          }
        ]
      });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found'
        });
      }

      res.json({
        success: true,
        data: { candidate }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch candidate',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const {
        first_name,
        last_name,
        email,
        phone,
        job_role_id,
        notes
      } = req.body;

      const candidate = await db.Candidate.create({
        company_id: req.companyId,
        first_name,
        last_name,
        email,
        phone,
        job_role_id,
        notes,
        status: 'new'
      });

      res.status(201).json({
        success: true,
        data: { candidate }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create candidate',
        error: error.message
      });
    }
  },

  async uploadResume(req, res) {
    try {
      const { id } = req.params;
      const file = req.file;

      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'Resume file required'
        });
      }

      const candidate = await db.Candidate.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found'
        });
      }

      // Read file content
      let textContent = '';
      const fileExt = path.extname(file.originalname).toLowerCase();

      try {
        if (fileExt === '.pdf') {
          const dataBuffer = fs.readFileSync(file.path);
          const pdfData = await pdfParse(dataBuffer);
          textContent = pdfData.text;
        } else if (['.doc', '.docx'].includes(fileExt)) {
          const result = await mammoth.extractRawText({ path: file.path });
          textContent = result.value;
        } else {
          textContent = fs.readFileSync(file.path, 'utf-8');
        }
      } catch (parseError) {
        console.error('File parsing error:', parseError);
        return res.status(400).json({
          success: false,
          message: 'Failed to parse resume file'
        });
      }

      // Create resume record
      const resume = await db.Resume.create({
        candidate_id: candidate.id,
        file_name: file.originalname,
        file_url: `/uploads/resumes/${file.filename}`,
        file_type: fileExt,
        file_size: file.size,
        parsing_status: 'processing'
      });

      // Trigger AI parsing via automation
      await automationService.triggerResumeParsing(
        req.companyId,
        resume.id,
        resume.file_url,
        resume.file_name
      );

      // Also parse directly
      const parseResult = await aiService.parseResume(textContent, fileExt);

      if (parseResult.success) {
        const parsedData = parseResult.data;

        // Update candidate with parsed data
        candidate.first_name = parsedData.name?.split(' ')[0] || candidate.first_name;
        candidate.last_name = parsedData.name?.split(' ').slice(1).join(' ') || candidate.last_name;
        candidate.email = parsedData.email || candidate.email;
        candidate.phone = parsedData.phone || candidate.phone;
        candidate.skills = parsedData.skills || [];
        candidate.experience_years = parsedData.experience_years || 0;
        candidate.current_position = parsedData.current_position || null;
        candidate.current_company = parsedData.current_company || null;
        candidate.education = parsedData.education || [];
        candidate.experience = parsedData.experience || [];
        candidate.parsed_data = parsedData;
        await candidate.save();

        // Update resume
        resume.parsed_content = parsedData;
        resume.parsing_status = 'completed';
        await resume.save();
      } else {
        resume.parsing_status = 'failed';
        resume.parsing_error = parseResult.error;
        await resume.save();
      }

      res.json({
        success: true,
        data: {
          resume,
          candidate,
          parsed: parseResult.success
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to upload resume',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const candidate = await db.Candidate.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found'
        });
      }

      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          candidate[key] = updateData[key];
        }
      });

      await candidate.save();

      res.json({
        success: true,
        data: { candidate }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update candidate',
        error: error.message
      });
    }
  },

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const candidate = await db.Candidate.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found'
        });
      }

      candidate.status = status;
      await candidate.save();

      res.json({
        success: true,
        data: { candidate }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update status',
        error: error.message
      });
    }
  },

  async delete(req, res) {
    try {
      const { id } = req.params;

      const candidate = await db.Candidate.findOne({
        where: { id, company_id: req.companyId }
      });

      if (!candidate) {
        return res.status(404).json({
          success: false,
          message: 'Candidate not found'
        });
      }

      await candidate.destroy();

      res.json({
        success: true,
        message: 'Candidate deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to delete candidate',
        error: error.message
      });
    }
  }
};

module.exports = candidatesController;

