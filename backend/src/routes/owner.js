const express = require('express');
const router = express.Router();
const { getOwnerDashboard } = require('../controllers/owner.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');

router.get('/dashboard', authMiddleware, requireRole('store_owner'), getOwnerDashboard);

module.exports = router;
