const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Resume = sequelize.define('Resume', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    candidate_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'candidates',
        key: 'id'
      }
    },
    file_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    file_url: {
      type: DataTypes.STRING,
      allowNull: false
    },
    file_type: {
      type: DataTypes.STRING
    },
    file_size: {
      type: DataTypes.INTEGER
    },
    parsed_content: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    parsing_status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      defaultValue: 'pending'
    },
    parsing_error: {
      type: DataTypes.TEXT
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'resumes',
    indexes: [
      { fields: ['candidate_id'] },
      { fields: ['parsing_status'] }
    ]
  });

  Resume.associate = (models) => {
    Resume.belongsTo(models.Candidate, { foreignKey: 'candidate_id', as: 'candidate' });
  };

  return Resume;
};

