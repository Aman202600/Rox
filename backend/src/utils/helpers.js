const sendSuccess = (res, statusCode = 200, message = 'Success', data = null) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const sendError = (res, statusCode = 500, message = 'Internal Server Error', data = null) => {
  return res.status(statusCode).json({ success: false, message, data });
};

const buildWhereClause = (filters) => {
  const { Op } = require('sequelize');
  const where = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      where[key] = { [Op.like]: `%${value}%` };
    }
  });
  return where;
};

const buildOrderClause = (sort, order, allowedFields) => {
  const safeSort = allowedFields.includes(sort) ? sort : allowedFields[0];
  const safeOrder = ['asc', 'desc'].includes((order || '').toLowerCase())
    ? order.toUpperCase()
    : 'ASC';
  return [[safeSort, safeOrder]];
};

module.exports = { sendSuccess, sendError, buildWhereClause, buildOrderClause };
