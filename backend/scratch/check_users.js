const { User } = require('../src/models');
const { connectDB, sequelize } = require('../src/config/db');

async function checkUsers() {
  try {
    await connectDB();
    const users = await User.findAll({ attributes: ['email', 'role'] });
    console.log('--- USERS IN DATABASE ---');
    console.table(users.map(u => u.toJSON()));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkUsers();
