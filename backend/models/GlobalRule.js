const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GlobalRule = sequelize.define('GlobalRule', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    value: {
      type: DataTypes.JSONB,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('string', 'number', 'boolean', 'object', 'array'),
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    created_by: {
      type: DataTypes.UUID
    }
  }, {
    tableName: 'global_rules',
    indexes: [
      { fields: ['key'] },
      { fields: ['category'] },
      { fields: ['is_active'] }
    ]
  });

  return GlobalRule;
};

