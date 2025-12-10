// ------------------------------------------------------------
// NOTE: THIS MODEL IS ONLY FOR CONCEPT ADMIN PANEL (PORTFOLIO PURPOSE)
// NOT OFFICIALLY USED IN THE APPISTAN ADMIN PANEL
// ------------------------------------------------------------

import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const AppUser = sequelize.define(
  'AppUser',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },

    // Display Picture (Profile Image)
    dp: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Profile image URL',
    },

    // Full Name
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Unique User ID (custom generated, not DB id)
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    // Contact Info
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    phoneCode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Personal Info
    age: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other'),
      allowNull: false,
    },

    // Category Info
    majorCategory: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'Primary category ID',
    },
    otherCategories: {
      type: DataTypes.JSON, // JSON array of IDs
      allowNull: true,
      comment: 'Array of category IDs',
    },

    // Account Info
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    // Language and Location
    language: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // User Role
    userType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'star', // can be 'star' or 'user'
    },

    // Keywords (search optimization)
    keywords: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // Pricing Info
    audioCallPrice: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    videoCallPrice: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    videoPrice: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    audioPrice: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // Associated Platforms (IDs or metadata)
    platforms: {
      type: DataTypes.JSON, // array of platform IDs or objects
      allowNull: true,
      comment: 'List of platform IDs or platform data',
    },
  },
  {
    sequelize,
    modelName: 'AppUser',
    tableName: 'app_users', // ✅ realistic table name
    timestamps: true,
    paranoid: true,
  }
);

export default AppUser;

// ------------------------------------------------------------
// NOTE: THIS MODEL IS ONLY FOR CONCEPT ADMIN PANEL (PORTFOLIO PURPOSE)
// NOT OFFICIALLY USED IN THE APPISTAN ADMIN PANEL
// ------------------------------------------------------------
