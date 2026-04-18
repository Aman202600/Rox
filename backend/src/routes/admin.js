const express = require('express');
const router = express.Router();
const {
  getDashboard,
  createUser,
  getUsers,
  getUserById,
  createStore,
  getStores,
  createUserValidation,
  createStoreValidation,
} = require('../controllers/admin.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');

router.use(authMiddleware, requireRole('admin'));

router.get('/dashboard', getDashboard);
router.post('/users', createUserValidation, validate, createUser);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/stores', createStoreValidation, validate, createStore);
router.get('/stores', getStores);

module.exports = router;
