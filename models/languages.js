const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Sequelize instance

const Language = sequelize.define('Language', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    language: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    // deletedAt: {
    //     type: DataTypes.DATE, // Paranoid for soft deletes
    // },
}, {
    timestamps: true, // Adds createdAt and updatedAt
    paranoid: true,   // Enables soft deletes
    tableName: 'languages', // Explicit table name
});

module.exports = Language;
