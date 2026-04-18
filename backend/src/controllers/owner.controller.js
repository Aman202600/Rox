const { Rating, User, Store } = require('../models');
const { sequelize } = require('../config/db');
const { sendSuccess, sendError } = require('../utils/helpers');

// GET /api/owner/dashboard
const getOwnerDashboard = async (req, res) => {
  try {
    const store = await Store.findOne({ where: { owner_id: req.user.id } });
    if (!store) {
      return sendError(res, 404, 'No store found for this owner.');
    }

    const avgResult = await Rating.findOne({
      where: { store_id: store.id },
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
      raw: true,
    });

    const avgRating = avgResult?.avgRating
      ? parseFloat(Number(avgResult.avgRating).toFixed(2))
      : null;

    const ratingsList = await Rating.findAll({
      where: { store_id: store.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']],
      attributes: ['id', 'rating', 'created_at'],
    });

    const formatted = ratingsList.map((r) => ({
      ratingId: r.id,
      rating: r.rating,
      createdAt: r.created_at,
      userName: r.user?.name || 'Unknown',
      userEmail: r.user?.email || '',
    }));

    return sendSuccess(res, 200, 'Owner dashboard fetched.', {
      store: { id: store.id, name: store.name, email: store.email, address: store.address },
      avgRating,
      totalRatings: formatted.length,
      ratingsList: formatted,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    return sendError(res, 500, 'Failed to fetch owner dashboard.');
  }
};

module.exports = { getOwnerDashboard };
