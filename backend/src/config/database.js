const mysql = require('mysql2/promise');
require('dotenv').config();

// Determine connection parameters (supports local MySQL, Railway, Render + TiDB Cloud)
const connectionUri = process.env.MYSQL_URL || process.env.DATABASE_URL;
const host = process.env.DB_HOST || process.env.MYSQLHOST || process.env.MYSQL_HOST || 'localhost';
const port = parseInt(process.env.DB_PORT || process.env.MYSQLPORT || process.env.MYSQL_PORT, 10) || 3306;
const user = process.env.DB_USER || process.env.MYSQLUSER || process.env.MYSQL_USER || 'root';
const password = process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || process.env.MYSQL_PASSWORD || '';
const database = process.env.DB_NAME || process.env.MYSQLDATABASE || process.env.MYSQL_DATABASE || 'mk_consultant';

// TiDB Cloud and managed MySQL services require TLS/SSL
const useSsl =
  process.env.DB_SSL === 'true' ||
  process.env.DB_SSL === '1' ||
  host.includes('tidbcloud.com') ||
  (connectionUri && connectionUri.includes('tidbcloud.com'));

const sslConfig = useSsl
  ? {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    }
  : undefined;

const poolConfig = connectionUri
  ? {
      uri: connectionUri,
      ...(sslConfig && { ssl: sslConfig }),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    }
  : {
      host,
      port,
      user,
      password,
      database,
      ...(sslConfig && { ssl: sslConfig }),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0
    };

const pool = mysql.createPool(poolConfig);

// Test connection
pool.getConnection()
  .then(conn => {
    console.log('Database connected successfully.');
    conn.release();
  })
  .catch(err => {
    console.error('Database connection failed:', err.message);
  });

module.exports = pool;
