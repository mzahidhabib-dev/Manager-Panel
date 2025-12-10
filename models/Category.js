// src/models/category.js
import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const Category = sequelize.define(
  'Category',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    img: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1, // 1 = active, 0 = inactive
    },
  },
  {
    tableName: 'categories', // <<--- explicit table name (prevents pluralization/case issues)
    timestamps: true,
  }
);

export default Category;






// models/category.js
// const { DataTypes } = require('sequelize');
// const sequelize = require('../config/db');

// const CategoryModel = sequelize.define('Category', {
//     id: {
//         type: DataTypes.INTEGER,
//         autoIncrement: true,
//         primaryKey: true
//     },
//     name: {
//         type: DataTypes.STRING,
//         allowNull: false
//     },
//     img: {
//         type: DataTypes.STRING,
//         allowNull: true
//     },
    
//     status: {
//         type: DataTypes.INTEGER,
//         allowNull: false,
//         defaultValue: 1
//     },
//     // type: {
//     //     type: DataTypes.ENUM('major', 'other'),
//     //     allowNull: false
//     // },
// }, {
//     timestamps: true,
//     paranoid: true
// });

// module.exports = CategoryModel;
