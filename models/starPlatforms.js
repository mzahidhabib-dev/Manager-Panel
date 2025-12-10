import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const StarPlatform = sequelize.define(
  'StarPlatform',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      // references: {
      //   model: Star,
      //   key: 'userId',
      // },
    },
    platformId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      // references: {
      //   model: Platform,
      //   key: 'id',
      // },
    },
    followers: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    posts: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    link: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    paranoid: true,
  }
);

export default StarPlatform;
