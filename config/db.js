import 'dotenv/config'; // automatically loads .env
import { Sequelize } from 'sequelize';

// Initialize Sequelize with environment variables
const sequelize = new Sequelize(
  process.env.DB_NAME,      // Database name
  process.env.DB_USER,      // Username
  process.env.DB_PASSWORD,  // Password
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || 'mysql',
    port: process.env.DB_PORT || 3306,
    logging: false, // Disable SQL logging in console
  }
);

// Test connection
sequelize.authenticate()
  .then(() => console.log('Database connected successfully.'))
  .catch(err => {
    console.error('Failed to connect to the database:', err);
    process.exit(1);
  });

export default sequelize;
