const User = require('./User');
const Store = require('./Store');
const Rating = require('./Rating');
const { sequelize } = require('../config/db');

// ── Associations ────────────────────────────────────────────────
// User owns Store
User.hasMany(Store, { 
  foreignKey: 'owner_id', 
  as: 'stores',
  onDelete: 'SET NULL',
  onUpdate: 'CASCADE'
});
Store.belongsTo(User, { 
  foreignKey: 'owner_id', 
  as: 'owner' 
});

// User has Rating
User.hasMany(Rating, { 
  foreignKey: 'user_id', 
  as: 'ratings',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Rating.belongsTo(User, { 
  foreignKey: 'user_id', 
  as: 'user' 
});

// Store has Rating
Store.hasMany(Rating, { 
  foreignKey: 'store_id', 
  as: 'ratings',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE'
});
Rating.belongsTo(Store, { 
  foreignKey: 'store_id', 
  as: 'store' 
});

// ── Hooks for Scalability ───────────────────────────────────────
// Automatically update Store's average_rating when ratings change
const updateAverageRating = async (store_id) => {
  try {
    const result = await Rating.findAll({
      where: { store_id },
      attributes: [[sequelize.fn('AVG', sequelize.col('rating')), 'avgRating']],
      raw: true,
    });
    
    const avg = parseFloat(result[0].avgRating) || 0;
    await Store.update({ average_rating: avg }, { where: { id: store_id } });
  } catch (error) {
    console.error('Error updating average rating:', error);
  }
};

Rating.afterCreate(async (rating) => {
  await updateAverageRating(rating.store_id);
});

Rating.afterUpdate(async (rating) => {
  await updateAverageRating(rating.store_id);
});

Rating.afterDestroy(async (rating) => {
  await updateAverageRating(rating.store_id);
});

module.exports = { User, Store, Rating };
