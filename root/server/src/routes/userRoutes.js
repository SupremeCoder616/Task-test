const express = require('express');
const { param, query } = require('express-validator');
const userController = require('../controllers/userController');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

router.get(
  '/',
  [query('search').optional().isString(), query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 }), validateRequest],
  userController.getUsers,
);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid user id'), validateRequest],
  userController.getUserById,
);

module.exports = router;
