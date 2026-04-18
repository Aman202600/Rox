const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const { User } = require('../models');
const { sendSuccess, sendError } = require('../utils/helpers');

// Validation rules
const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 3, max: 60 })
    .withMessage('Name must be between 3 and 60 characters.'),
  body('email').trim().isEmail().withMessage('Please provide a valid email.').normalizeEmail(),
  body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8–16 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
    .withMessage('Password must contain at least one special character.'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 400 })
    .withMessage('Address cannot exceed 400 characters.'),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const changePasswordValidation = [
  body('oldPassword').notEmpty().withMessage('Old password is required.'),
  body('newPassword')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8–16 characters.')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter.')
    .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
    .withMessage('Password must contain at least one special character.'),
];

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, address } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return sendError(res, 409, 'Email already registered.');
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, address, role: 'user' });

    const token = generateToken(user);

    return sendSuccess(res, 201, 'Registration successful.', {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Register error:', error);
    return sendError(res, 500, 'Registration failed. Please try again.');
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`🔑 Login attempt: ${email}`);

    const user = await User.findOne({ where: { email } });
    if (!user) {
      console.log(`❌ Login failed: User not found (${email})`);
      return sendError(res, 401, 'Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(`❌ Login failed: Password mismatch for ${email}`);
      return sendError(res, 401, 'Invalid email or password.');
    }

    console.log(`✅ Login successful: ${email} (${user.role})`);
    const token = generateToken(user);

    return sendSuccess(res, 200, 'Login successful.', {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error('Login error:', error);
    return sendError(res, 500, 'Login failed. Please try again.');
  }
};

// POST /api/auth/logout
const logout = (req, res) => {
  res.clearCookie('token');
  return sendSuccess(res, 200, 'Logged out successfully.');
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return sendError(res, 400, 'Old password is incorrect.');
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashed });

    return sendSuccess(res, 200, 'Password changed successfully.');
  } catch (error) {
    console.error('Change password error:', error);
    return sendError(res, 500, 'Failed to change password.');
  }
};

module.exports = {
  register,
  login,
  logout,
  changePassword,
  registerValidation,
  loginValidation,
  changePasswordValidation,
};
