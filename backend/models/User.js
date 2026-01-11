const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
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
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isEmail: true
      }
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING
    },
    employee_id: {
      type: DataTypes.STRING
    },
    department: {
      type: DataTypes.STRING
    },
    designation: {
      type: DataTypes.STRING
    },
    joining_date: {
      type: DataTypes.DATE
    },
    avatar: {
      type: DataTypes.STRING
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    last_login: {
      type: DataTypes.DATE
    },
    refresh_token: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: 'users',
    indexes: [
      { fields: ['company_id'] },
      { fields: ['email'] },
      { fields: ['employee_id'] },
      { fields: ['is_active'] }
    ],
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      }
    }
  });

  User.associate = (models) => {
    User.belongsTo(models.Company, { foreignKey: 'company_id', as: 'company' });
    User.belongsToMany(models.Role, {
      through: 'user_roles',
      foreignKey: 'user_id',
      as: 'roles'
    });
    User.hasMany(models.Attendance, { foreignKey: 'user_id', as: 'attendances' });
    User.hasMany(models.Leave, { foreignKey: 'user_id', as: 'leaves' });
    User.hasMany(models.Payroll, { foreignKey: 'user_id', as: 'payrolls' });
    User.hasMany(models.Message, { foreignKey: 'sender_id', as: 'sent_messages' });
    User.hasMany(models.Meeting, { foreignKey: 'organizer_id', as: 'organized_meetings' });
    User.belongsToMany(models.Meeting, {
      through: 'meeting_participants',
      foreignKey: 'user_id',
      as: 'meetings'
    });
  };

  User.prototype.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
  };

  return User;
};

