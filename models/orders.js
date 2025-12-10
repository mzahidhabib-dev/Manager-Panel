// models/Booking.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';
import Star from './stars.js';
import User from './User.js';

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    allowNull: false,
  },
  starId: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: Star,
      key: 'userId',
    },
  },
  uid: {
    type: DataTypes.STRING,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  details: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  amount: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  duration: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  deliveryFee: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  canceledReason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  requestedDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  activeDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  rejectedDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  canceledDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  refundDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  deliveryDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  approveDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  feedbackDate: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  timestamps: true,
  tableName: 'bookings',
});

export default Booking;
