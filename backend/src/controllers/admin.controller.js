const bcrypt = require('bcryptjs');
const { body } = require('express-validator');
const { Op } = require('sequelize');
const { User, Store, Rating } = require('../models');
const { sequelize } = require('../config/db');
const { sendSuccess, sendError, buildWhereClause, buildOrderClause } = require('../utils/helpers');

// Validation
const createUserValidation = [
  body('name').trim().isLength({ min: 3, max: 60 }).withMessage('Name must be 3–60 characters.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8–16 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
    .withMessage('Password must contain at least one special character.'),
  body('address').optional().trim().isLength({ max: 400 }).withMessage('Address max 400 chars.'),
  body('role')
    .isIn(['admin', 'user', 'store_owner'])
    .withMessage('Role must be admin, user, or store_owner.'),
];

const createStoreValidation = [
  body('name').trim().isLength({ min: 3, max: 60 }).withMessage('Store name must be 3–60 characters.'),
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('address').optional().trim().isLength({ max: 400 }).withMessage('Address max 400 chars.'),
  body('owner_id').optional().isInt().withMessage('owner_id must be an integer.'),
];

// GET /api/admin/dashboard
const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      User.count(),
      Store.count(),
      Rating.count(),
    ]);
    return sendSuccess(res, 200, 'Dashboard data fetched.', {
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    return sendError(res, 500, 'Failed to fetch dashboard data.');
  }
};

// POST /api/admin/users
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return sendError(res, 409, 'Email already registered.');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, address, role });

    return sendSuccess(res, 201, 'User created successfully.', {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      address: user.address,
    });
  } catch (error) {
    console.error('Create user error:', error);
    return sendError(res, 500, 'Failed to create user.');
  }
};

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { name, email, address, role, sort = 'name', order = 'asc' } = req.query;

    const whereFilters = {};
    if (name) whereFilters.name = { [Op.like]: `%${name}%` };
    if (email) whereFilters.email = { [Op.like]: `%${email}%` };
    if (address) whereFilters.address = { [Op.like]: `%${address}%` };
    if (role) whereFilters.role = role;

    const allowedSort = ['name', 'email', 'address', 'role', 'created_at'];
    const orderClause = buildOrderClause(sort, order, allowedSort);

    const users = await User.findAll({
      where: whereFilters,
      order: orderClause,
      attributes: ['id', 'name', 'email', 'address', 'role', 'created_at'],
    });

    return sendSuccess(res, 200, 'Users fetched.', users);
  } catch (error) {
    console.error('Get users error:', error);
    return sendError(res, 500, 'Failed to fetch users.');
  }
};

// GET /api/admin/users/:id
const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'created_at'],
    });

    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    let avgRating = null;
    if (user.role === 'store_owner') {
      const store = await Store.findOne({ where: { owner_id: user.id } });
      if (store) {
        const result = await Rating.findOne({
          where: { store_id: store.id },
          attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
          raw: true,
        });
        avgRating = result?.avgRating ? parseFloat(Number(result.avgRating).toFixed(2)) : null;
      }
    }

    return sendSuccess(res, 200, 'User detail fetched.', { ...user.toJSON(), avgRating });
  } catch (error) {
    console.error('Get user by ID error:', error);
    return sendError(res, 500, 'Failed to fetch user.');
  }
};

// POST /api/admin/stores
const createStore = async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    const existing = await Store.findOne({ where: { email } });
    if (existing) {
      return sendError(res, 409, 'Store email already registered.');
    }

    if (owner_id) {
      const owner = await User.findByPk(owner_id);
      if (!owner) {
        return sendError(res, 404, 'Owner user not found.');
      }
    }

    const store = await Store.create({ name, email, address, owner_id: owner_id || null });

    return sendSuccess(res, 201, 'Store created successfully.', store);
  } catch (error) {
    console.error('Create store error:', error);
    return sendError(res, 500, 'Failed to create store.');
  }
};

// GET /api/admin/stores
const getStores = async (req, res) => {
  try {
    const { name, email, address, sort = 'name', order = 'asc' } = req.query;

    const whereFilters = {};
    if (name) whereFilters.name = { [Op.like]: `%${name}%` };
    if (email) whereFilters.email = { [Op.like]: `%${email}%` };
    if (address) whereFilters.address = { [Op.like]: `%${address}%` };

    const allowedSort = ['name', 'email', 'address', 'created_at'];
    const orderClause = buildOrderClause(sort, order, allowedSort);

    const stores = await Store.findAll({
      where: whereFilters,
      order: orderClause,
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
      attributes: ['id', 'name', 'email', 'address', 'owner_id', 'created_at', 'average_rating'],
    });

    const formatted = stores.map((s) => ({
      ...s.toJSON(),
      avgRating: s.average_rating ? parseFloat(s.average_rating) : null,
    }));

    return sendSuccess(res, 200, 'Stores fetched.', formatted);
  } catch (error) {
    console.error('Get stores error:', error);
    return sendError(res, 500, 'Failed to fetch stores.');
  }
};

module.exports = {
  getDashboard,
  createUser,
  getUsers,
  getUserById,
  createStore,
  getStores,
  createUserValidation,
  createStoreValidation,
};
