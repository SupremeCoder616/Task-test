const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { getAccessibleProject } = require('../utils/access');
const ApiError = require('../utils/ApiError');
const { sendSuccessResponse } = require('../utils/apiResponse');

const createComment = async (req, res, next) => {
  try {
    const { text, taskId } = req.body;
    const task = await Task.findById(taskId);

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    await getAccessibleProject(task.projectId, req.user._id);

    const comment = await Comment.create({
      text,
      taskId: task._id,
      userId: req.user._id,
      projectId: task.projectId,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      'userId',
      'name email role',
    );

    return sendSuccessResponse(res, {
      statusCode: 201,
      message: 'Comment added successfully',
      data: populatedComment,
    });
  } catch (error) {
    return next(error);
  }
};

const getCommentsByTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    await getAccessibleProject(task.projectId, req.user._id);

    const comments = await Comment.find({ taskId: task._id })
      .populate('userId', 'name email role')
      .sort({ createdAt: 1 });

    return sendSuccessResponse(res, {
      data: comments,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createComment,
  getCommentsByTask,
};
