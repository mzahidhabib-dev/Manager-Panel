import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Platform = sequelize.define(
  'Platform',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
     title: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    icon: {
      type: DataTypes.STRING,
      allowNull: false,
    },
     status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1, // 1 for active, 0 for inactive
      },
   
  },
  {
    timestamps: true,
    tableName: 'platforms',
  }
);

export default Platform;
