// models/SuggestedStar.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const SuggestedStar = sequelize.define('SuggestedStar', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  dp: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  uId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  followers: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  platform: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM('pending', 'accepted', 'created', 'declined'),
    defaultValue: 'pending',
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 1,
  },
}, {
  tableName: 'suggest_star',
  timestamps: true,
  paranoid: true,
});

export default SuggestedStar;
