require('dotenv').config();
const { Sequelize } = require('sequelize');

// ── 🧪 DEBUG: Environment Check ───────────────────────────────
console.log('──────────────────────────────────────────────────');
console.log('🔍 DATABASE CONNECTION ATTEMPT');
console.log('   Host:     ', process.env.DB_HOST);
console.log('   Port:     ', process.env.DB_PORT);
console.log('   Database: ', process.env.DB_NAME);
console.log('   User:     ', process.env.DB_USER);
console.log('   SSL:      ', process.env.DB_SSL);
// Check for environment variables
console.log('   Auth:     ', process.env.DB_PASSWORD ? '✅ Password provided' : '❌ NO PASSWORD PROVIDED');
console.log('──────────────────────────────────────────────────');

const sslConfig =
  process.env.DB_SSL === 'true'
    ? {
        ssl: {
          rejectUnauthorized: false,
          minVersion: 'TLSv1.2'
        }
      }
    : {};

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host:    process.env.DB_HOST,
    port:    Number(process.env.DB_PORT) || 5432,
    dialect: 'postgres',
    logging: false, 
    pool: {
      max:     5,
      min:     0,
      acquire: 60000, 
      idle:    10000,
    },
    // PostgreSQL specific options
    dialectOptions: {
      ...sslConfig,
      connectTimeout: 60000,
    },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL successfully!');
  } catch (error) {
    console.error('❌ CONNECTION FAILED:');
    console.error('   Error Type:', error.name);
    console.error('   Message:   ', error.message);
    
    if (error.message.includes('password authentication failed')) {
      console.error('\n💡 HINT: The password in your .env does not match your PostgreSQL password.');
      console.error('   Current DB_USER: ' + process.env.DB_USER);
      console.error('   Update DB_PASSWORD in .env with the password you set via ALTER USER.');
    } else if (error.message.includes('database "' + process.env.DB_NAME + '" does not exist')) {
      console.error('\n💡 HINT: The database "' + process.env.DB_NAME + '" was not found.');
      console.error('   Please create it using: CREATE DATABASE ' + process.env.DB_NAME + ';');
    }
    
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
