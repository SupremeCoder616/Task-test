const express = require('express');
const { body, param, query, oneOf } = require('express-validator');
const projectController = require('../controllers/projectController');
const validateRequest = require('../middlewares/validateRequest');

const router = express.Router();

router.get(
  '/',
  [
    query('search').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    validateRequest,
  ],
  projectController.getProjects,
);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Project title is required'),
    body('description').optional().isString(),
    validateRequest,
  ],
  projectController.createProject,
);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid project id'), validateRequest],
  projectController.getProjectById,
);

router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid project id'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('description').optional().isString(),
    validateRequest,
  ],
  projectController.updateProject,
);

router.delete(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid project id'), validateRequest],
  projectController.deleteProject,
);

router.post(
  '/:id/invite',
  [
    param('id').isMongoId().withMessage('Invalid project id'),
    oneOf(
      [
        body('email').isEmail().withMessage('Provide a valid email'),
        body('userId').isMongoId().withMessage('Provide a valid user id'),
      ],
      'Either email or userId is required',
    ),
    validateRequest,
  ],
  projectController.inviteMember,
);

module.exports = router;
