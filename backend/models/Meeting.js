const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Meeting = sequelize.define('Meeting', {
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
    organizer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT
    },
    meeting_type: {
      type: DataTypes.ENUM('instant', 'scheduled'),
      defaultValue: 'instant'
    },
    scheduled_at: {
      type: DataTypes.DATE
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 60 // minutes
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
      defaultValue: 'scheduled'
    },
    meeting_url: {
      type: DataTypes.STRING
    },
    room_id: {
      type: DataTypes.STRING,
      unique: true
    },
    settings: {
      type: DataTypes.JSONB,
      defaultValue: {
        recording_enabled: false,
        ai_assistant_enabled: false,
        screen_sharing_enabled: true
      }
    },
    started_at: {
      type: DataTypes.DATE
    },
    ended_at: {
      type: DataTypes.DATE
    }
  }, {
    tableName: 'meetings',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['organizer_id'] },
      { fields: ['status'] },
      { fields: ['scheduled_at'] },
      { fields: ['room_id'] }
    ]
  });

  Meeting.associate = (models) => {
    Meeting.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    Meeting.belongsTo(models.User, { foreignKey: 'organizer_id', as: 'organizer' });
    Meeting.belongsToMany(models.User, {
      through: 'meeting_participants',
      foreignKey: 'meeting_id',
      as: 'participants'
    });
    Meeting.hasMany(models.MeetingSummary, { foreignKey: 'meeting_id', as: 'summaries' });
  };

  return Meeting;
};

