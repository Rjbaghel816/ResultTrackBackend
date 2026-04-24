import { config } from 'dotenv';

config();

const DB_CONFIG = {
  host: process.env.DB_HOST,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dialect: process.env.DB_DIALECT,
  logging: process.env.DEBUG_MODE === 'true' ? console.log : false,
  pool: {
    max: parseInt(process.env.DB_POOL_MAX, 10),
    min: parseInt(process.env.DB_POOL_MIN, 10),
    acquire: parseInt(process.env.DB_POOL_ACQUIRE, 10),
    idle: parseInt(process.env.DB_POOL_IDLE, 10)
  }
};

console.log(`🔌 Attempting to connect to database "${DB_CONFIG.database}" on "${DB_CONFIG.host}" as user "${DB_CONFIG.username}"`);

export default DB_CONFIG;