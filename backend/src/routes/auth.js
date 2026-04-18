const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  changePassword,
  registerValidation,
  loginValidation,
  changePasswordValidation,
} = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/logout', logout);
router.put('/change-password', authMiddleware, changePasswordValidation, validate, changePassword);

module.exports = router;
