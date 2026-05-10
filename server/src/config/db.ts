import mysql from 'mysql2/promise';
import { env } from './env';

export const pool = mysql.createPool({
  host: env.dbHost,
  port: env.dbPort,
  user: env.dbUser,
  password: env.dbPassword,
  database: env.dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: true,
});

let databaseAvailable = false;

export const checkDatabaseConnection = async () => {
  try {
    const connection = await pool.getConnection();
    connection.release();
    databaseAvailable = true;
  } catch (error) {
    databaseAvailable = false;
    console.warn('Database unavailable, using in-memory fallback.');
    console.warn(error);
  }
  return databaseAvailable;
};

export const isDatabaseAvailable = () => databaseAvailable;
