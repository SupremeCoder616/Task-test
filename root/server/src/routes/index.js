const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const projectRoutes = require('./projectRoutes');
const boardRoutes = require('./boardRoutes');
const taskRoutes = require('./taskRoutes');
const commentRoutes = require('./commentRoutes');
const { authenticate } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', authenticate, userRoutes);
router.use('/projects', authenticate, projectRoutes);
router.use('/boards', authenticate, boardRoutes);
router.use('/tasks', authenticate, taskRoutes);
router.use('/comments', authenticate, commentRoutes);

module.exports = router;
