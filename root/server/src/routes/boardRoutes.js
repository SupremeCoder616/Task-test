const express = require('express');
const { body, param } = require('express-validator');
const boardController = require('../controllers/boardController');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Board title is required'),
    body('status')
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Board status must be todo, in-progress, or done'),
    body('projectId').isMongoId().withMessage('Valid projectId is required'),
    body('order').optional().isInt({ min: 0 }),
    validateRequest,
  ],
  boardController.createBoard,
);

router.get(
  '/:projectId',
  [param('projectId').isMongoId().withMessage('Invalid project id'), validateRequest],
  boardController.getBoardsByProject,
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid board id'),
    body('title').optional().trim().notEmpty().withMessage('Board title cannot be empty'),
    body('status')
      .optional()
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Board status must be todo, in-progress, or done'),
    body('order').optional().isInt({ min: 0 }),
    validateRequest,
  ],
  boardController.updateBoard,
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid board id'), validateRequest],
  boardController.deleteBoard,
);

module.exports = router;
