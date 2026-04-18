const { Op } = require('sequelize');
const { body } = require('express-validator');
const { Store, Rating, User } = require('../models');
const { sequelize } = require('../config/db');
const { sendSuccess, sendError } = require('../utils/helpers');

const ratingValidation = [
  body('storeId').isInt({ min: 1 }).withMessage('Valid storeId is required.'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
];

const updateRatingValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5.'),
];

// GET /api/stores
const getStores = async (req, res) => {
  try {
    const { name, address } = req.query;

    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };

    const stores = await Store.findAll({
      where,
      attributes: ['id', 'name', 'email', 'address', 'average_rating'],
      order: [['name', 'ASC']],
    });

    // Fetch current user's ratings for each store
    const userRatings = await Rating.findAll({
      where: { user_id: req.user.id },
      attributes: ['store_id', 'id', 'rating'],
      raw: true,
    });

    const ratingMap = {};
    userRatings.forEach((r) => {
      ratingMap[r.store_id] = { ratingId: r.id, userRating: r.rating };
    });

    const result = stores.map((s) => {
      const raw = s.toJSON();
      return {
        ...raw,
        avgRating: raw.average_rating ? parseFloat(raw.average_rating) : null,
        userRating: ratingMap[raw.id]?.userRating || null,
        ratingId: ratingMap[raw.id]?.ratingId || null,
      };
    });

    return sendSuccess(res, 200, 'Stores fetched.', result);
  } catch (error) {
    console.error('Get stores (user) error:', error);
    return sendError(res, 500, 'Failed to fetch stores.');
  }
};

// POST /api/ratings
const submitRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    const store = await Store.findByPk(storeId);
    if (!store) {
      return sendError(res, 404, 'Store not found.');
    }

    const existing = await Rating.findOne({
      where: { user_id: req.user.id, store_id: storeId },
    });

    if (existing) {
      return sendError(res, 409, 'You have already rated this store. Use update instead.');
    }

    const newRating = await Rating.create({
      user_id: req.user.id,
      store_id: storeId,
      rating,
    });

    return sendSuccess(res, 201, 'Rating submitted.', newRating);
  } catch (error) {
    console.error('Submit rating error:', error);
    return sendError(res, 500, 'Failed to submit rating.');
  }
};

// PUT /api/ratings/:id
const updateRating = async (req, res) => {
  try {
    const { rating } = req.body;

    const existing = await Rating.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!existing) {
      return sendError(res, 404, 'Rating not found or not owned by you.');
    }

    await existing.update({ rating });

    return sendSuccess(res, 200, 'Rating updated.', existing);
  } catch (error) {
    console.error('Update rating error:', error);
    return sendError(res, 500, 'Failed to update rating.');
  }
};

module.exports = {
  getStores,
  submitRating,
  updateRating,
  ratingValidation,
  updateRatingValidation,
};
