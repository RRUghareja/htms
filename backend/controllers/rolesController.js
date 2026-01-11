const db = require('../models');

const rolesController = {
  async getAll(req, res) {
    try {
      const roles = await db.Role.findAll({
        where: { is_active: true },
        include: [
          {
            model: db.Permission,
            as: 'permissions',
            through: { attributes: [] }
          }
        ],
        order: [['name', 'ASC']]
      });

      res.json({
        success: true,
        data: { roles }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch roles',
        error: error.message
      });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;

      const role = await db.Role.findByPk(id, {
        include: [
          {
            model: db.Permission,
            as: 'permissions',
            through: { attributes: [] }
          }
        ]
      });

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      res.json({
        success: true,
        data: { role }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch role',
        error: error.message
      });
    }
  },

  async getPermissions(req, res) {
    try {
      const { id } = req.params;

      const role = await db.Role.findByPk(id, {
        include: [
          {
            model: db.Permission,
            as: 'permissions',
            through: { attributes: [] }
          }
        ]
      });

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      res.json({
        success: true,
        data: { permissions: role.permissions }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to fetch permissions',
        error: error.message
      });
    }
  },

  async create(req, res) {
    try {
      const { name, code, description, permission_ids } = req.body;

      const role = await db.Role.create({
        name,
        code: code.toUpperCase(),
        description,
        is_system: false
      });

      if (permission_ids && permission_ids.length > 0) {
        const permissions = await db.Permission.findAll({
          where: { id: permission_ids }
        });
        await role.setPermissions(permissions);
      }

      const createdRole = await db.Role.findByPk(role.id, {
        include: [
          {
            model: db.Permission,
            as: 'permissions',
            through: { attributes: [] }
          }
        ]
      });

      res.status(201).json({
        success: true,
        data: { role: createdRole }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to create role',
        error: error.message
      });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description, is_active } = req.body;

      const role = await db.Role.findByPk(id);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      if (role.is_system) {
        return res.status(400).json({
          success: false,
          message: 'Cannot modify system role'
        });
      }

      if (name) role.name = name;
      if (description) role.description = description;
      if (is_active !== undefined) role.is_active = is_active;

      await role.save();

      res.json({
        success: true,
        data: { role }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update role',
        error: error.message
      });
    }
  },

  async updatePermissions(req, res) {
    try {
      const { id } = req.params;
      const { permission_ids } = req.body;

      const role = await db.Role.findByPk(id);

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      if (role.is_system) {
        return res.status(400).json({
          success: false,
          message: 'Cannot modify system role permissions'
        });
      }

      const permissions = await db.Permission.findAll({
        where: { id: permission_ids }
      });

      await role.setPermissions(permissions);

      const updatedRole = await db.Role.findByPk(role.id, {
        include: [
          {
            model: db.Permission,
            as: 'permissions',
            through: { attributes: [] }
          }
        ]
      });

      res.json({
        success: true,
        data: { role: updatedRole }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to update permissions',
        error: error.message
      });
    }
  }
};

module.exports = rolesController;

