const express = require('express');
const { body, param, query } = require('express-validator');
const taskController = require('../controllers/taskController');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('description').optional().isString(),
    body('status')
      .optional()
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Status must be todo, in-progress, or done'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('dueDate').optional().isISO8601().withMessage('Due date must be a valid ISO date'),
    body('assignedTo').optional({ values: 'falsy' }).isMongoId().withMessage('assignedTo must be a valid user id'),
    body('boardId').isMongoId().withMessage('Valid boardId is required'),
    body('projectId').isMongoId().withMessage('Valid projectId is required'),
    validateRequest,
  ],
  taskController.createTask,
);

router.get(
  '/',
  [
    query('projectId').optional().isMongoId(),
    query('status').optional().isIn(['todo', 'in-progress', 'done']),
    query('priority').optional().isIn(['low', 'medium', 'high']),
    query('assignedTo').optional().isMongoId(),
    query('boardId').optional().isMongoId(),
    query('dueDate').optional().isISO8601(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    validateRequest,
  ],
  taskController.getTasks,
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid task id'),
    body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty'),
    body('description').optional().isString(),
    body('status')
      .optional()
      .isIn(['todo', 'in-progress', 'done'])
      .withMessage('Status must be todo, in-progress, or done'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium, or high'),
    body('dueDate').optional().isISO8601().withMessage('Due date must be a valid ISO date'),
    body('assignedTo').optional({ values: 'falsy' }).isMongoId().withMessage('assignedTo must be a valid user id'),
    body('boardId').optional().isMongoId().withMessage('boardId must be a valid board id'),
    validateRequest,
  ],
  taskController.updateTask,
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid task id'), validateRequest],
  taskController.deleteTask,
);

module.exports = router;
