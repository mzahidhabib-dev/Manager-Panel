import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';
import Star from './stars.js';
import User from './User.js';

const Review = sequelize.define(
  'Review',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    bookingId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    starId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Star,
        key: 'userId',
      },
    },
    uId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    rating: {
      type: DataTypes.FLOAT,
      allowNull: false,
      validate: {
        min: 0,
        max: 5,
      },
    },
    feedback: {
      type: DataTypes.TEXT('long'),
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: 'reviews',
  }
);

export default Review;
