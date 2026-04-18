require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, sequelize } = require('../config/db');
const { User, Store, Rating } = require('../models');

const seed = async () => {
  try {
    await connectDB();
    await sequelize.sync({ alter: true });
    console.log('🌱 Starting seed...');

    // Clear existing data in order
    await Rating.destroy({ where: {} });
    await Store.destroy({ where: {} });
    await User.destroy({ where: {} });

    const hash = (pw) => bcrypt.hash(pw, 10);

    // ── Users ─────────────────────────────────────────────────
    const admin = await User.create({
      name: 'Administrator Super User One',
      email: 'admin@app.com',
      password: await hash('Admin@1234'),
      address: '123 Admin Street, New York, NY 10001',
      role: 'admin',
    });

    const owner = await User.create({
      name: 'Store Owner Primary Account',
      email: 'owner@app.com',
      password: await hash('Owner@1234'),
      address: '456 Owner Avenue, Los Angeles, CA 90001',
      role: 'store_owner',
    });

    const user1 = await User.create({
      name: 'Regular User One Testing',
      email: 'user1@app.com',
      password: await hash('User1@1234'),
      address: '789 User Lane, Chicago, IL 60601',
      role: 'user',
    });

    const user2 = await User.create({
      name: 'Regular User Two Testing',
      email: 'user2@app.com',
      password: await hash('User2@1234'),
      address: '321 User Blvd, Houston, TX 77001',
      role: 'user',
    });

    const user3 = await User.create({
      name: 'Regular User Three Testing',
      email: 'user3@app.com',
      password: await hash('User3@1234'),
      address: '654 User Road, Phoenix, AZ 85001',
      role: 'user',
    });

    // ── Stores ────────────────────────────────────────────────
    const store1 = await Store.create({
      name: 'The Grand Marketplace Store',
      email: 'grandmarket@store.com',
      address: '100 Market Street, San Francisco, CA 94105',
      owner_id: owner.id,
    });

    const store2 = await Store.create({
      name: 'Downtown Electronics Superstore',
      email: 'downtown.electronics@store.com',
      address: '200 Tech Avenue, Seattle, WA 98101',
      owner_id: null,
    });

    const store3 = await Store.create({
      name: 'Fresh Organic Grocery Center',
      email: 'fresh.organic@store.com',
      address: '300 Green Lane, Portland, OR 97201',
      owner_id: null,
    });

    // ── Ratings ───────────────────────────────────────────────
    await Rating.bulkCreate([
      { user_id: user1.id, store_id: store1.id, rating: 4 },
      { user_id: user2.id, store_id: store1.id, rating: 5 },
      { user_id: user3.id, store_id: store1.id, rating: 3 },
      { user_id: user1.id, store_id: store2.id, rating: 5 },
      { user_id: user2.id, store_id: store2.id, rating: 4 },
      { user_id: user1.id, store_id: store3.id, rating: 2 },
      { user_id: user3.id, store_id: store3.id, rating: 4 },
    ]);

    console.log('✅ Seed completed successfully!');
    console.log('────────────────────────────────────');
    console.log('Admin:        admin@app.com   / Admin@1234');
    console.log('Store Owner:  owner@app.com   / Owner@1234');
    console.log('User 1:       user1@app.com   / User1@1234');
    console.log('User 2:       user2@app.com   / User2@1234');
    console.log('User 3:       user3@app.com   / User3@1234');
    console.log('────────────────────────────────────');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
