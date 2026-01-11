const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MeetingSummary = sequelize.define('MeetingSummary', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    meeting_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'meetings',
        key: 'id'
      }
    },
    transcription: {
      type: DataTypes.TEXT
    },
    summary: {
      type: DataTypes.TEXT
    },
    action_items: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    key_points: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    participants_summary: {
      type: DataTypes.JSONB,
      defaultValue: {}
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0 // in minutes
    },
    status: {
      type: DataTypes.ENUM('processing', 'completed', 'failed'),
      defaultValue: 'processing'
    },
    error_message: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'meeting_summaries',
    indexes: [
      { fields: ['meeting_id'] },
      { fields: ['status'] }
    ]
  });

  MeetingSummary.associate = (models) => {
    MeetingSummary.belongsTo(models.Meeting, { foreignKey: 'meeting_id', as: 'meeting' });
  };

  return MeetingSummary;
};

