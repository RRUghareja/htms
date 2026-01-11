const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Candidate = sequelize.define('Candidate', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    company_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'companies',
        key: 'id'
      }
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    phone: {
      type: DataTypes.STRING
    },
    skills: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: []
    },
    experience_years: {
      type: DataTypes.INTEGER
    },
    current_position: {
      type: DataTypes.STRING
    },
    current_company: {
      type: DataTypes.STRING
    },
    education: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    experience: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    parsed_data: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      defaultValue: 0
    },
    status: {
      type: DataTypes.ENUM('new', 'reviewing', 'shortlisted', 'interviewing', 'offered', 'hired', 'rejected'),
      defaultValue: 'new'
    },
    job_role_id: {
      type: DataTypes.UUID
    },
    notes: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'candidates',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['email'] },
      { fields: ['status'] },
      { fields: ['score'] }
    ]
  });

  Candidate.associate = (models) => {
    Candidate.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Candidate.hasMany(models.Resume, { foreignKey: 'candidate_id', as: 'resumes' });
  };

  return Candidate;
};

