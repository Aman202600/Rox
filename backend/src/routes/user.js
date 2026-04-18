const express = require('express');
const router = express.Router();
const {
  getStores,
  submitRating,
  updateRating,
  ratingValidation,
  updateRatingValidation,
} = require('../controllers/store.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const requireRole = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');

// Store listing — for regular users
router.get('/stores', authMiddleware, requireRole('user'), getStores);

// Ratings — for regular users
router.post('/ratings', authMiddleware, requireRole('user'), ratingValidation, validate, submitRating);
router.put('/ratings/:id', authMiddleware, requireRole('user'), updateRatingValidation, validate, updateRating);

module.exports = router;
