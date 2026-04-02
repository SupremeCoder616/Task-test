const express = require('express');
const { body, param } = require('express-validator');
const commentController = require('../controllers/commentController');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

router.post(
  '/',
  [
    body('text').trim().notEmpty().withMessage('Comment text is required'),
    body('taskId').isMongoId().withMessage('Valid taskId is required'),
    validateRequest,
  ],
  commentController.createComment,
);

router.get(
  '/:taskId',
  [param('taskId').isMongoId().withMessage('Invalid task id'), validateRequest],
  commentController.getCommentsByTask,
);

module.exports = router;
