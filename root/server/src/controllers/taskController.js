const Board = require('../models/Board');
const Comment = require('../models/Comment');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { getAccessibleProject } = require('../utils/access');
const ApiError = require('../utils/ApiError');
const { sendSuccessResponse } = require('../utils/apiResponse');
const { getPagination, buildPaginationMeta } = require('../utils/query');

const ensureAssignableUser = async (project, assignedTo) => {
  if (!assignedTo) {
    return null;
  }

  const isMember = [project.owner.toString(), ...project.members.map(String)].includes(
    assignedTo.toString(),
  );

  if (!isMember) {
    throw new ApiError(400, 'Assigned user must be part of the project');
  }

  return assignedTo;
};

const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      boardId,
      projectId,
    } = req.body;

    const project = await getAccessibleProject(projectId, req.user._id);
    const board = await Board.findOne({ _id: boardId, projectId });

    if (!board) {
      throw new ApiError(404, 'Board not found for this project');
    }

    await ensureAssignableUser(project, assignedTo);

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo: assignedTo || null,
      boardId,
      projectId,
      status: board.status,
    });

    const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email role');

    return sendSuccessResponse(res, {
      statusCode: 201,
      message: 'Task created successfully',
      data: populatedTask,
    });
  } catch (error) {
    return next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};

    if (req.query.projectId) {
      const project = await getAccessibleProject(req.query.projectId, req.user._id);
      filter.projectId = project._id;
    } else {
      const projectIds = await Project.find({
        $or: [{ owner: req.user._id }, { members: req.user._id }],
      }).distinct('_id');

      filter.projectId = { $in: projectIds };
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      filter.priority = req.query.priority;
    }

    if (req.query.assignedTo) {
      filter.assignedTo = req.query.assignedTo;
    }

    if (req.query.boardId) {
      filter.boardId = req.query.boardId;
    }

    if (req.query.search?.trim()) {
      filter.$text = { $search: req.query.search.trim() };
    }

    if (req.query.dueDate) {
      const start = new Date(req.query.dueDate);
      const end = new Date(req.query.dueDate);
      end.setUTCHours(23, 59, 59, 999);
      filter.dueDate = { $gte: start, $lte: end };
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignedTo', 'name email role')
        .populate('boardId', 'title status order')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    return sendSuccessResponse(res, {
      data: tasks,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (error) {
    return next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    const project = await getAccessibleProject(task.projectId, req.user._id);

    let nextBoard = null;

    if (req.body.boardId) {
      nextBoard = await Board.findOne({ _id: req.body.boardId, projectId: task.projectId });

      if (!nextBoard) {
        throw new ApiError(404, 'Target board not found for this project');
      }
    }

    if (!nextBoard && req.body.status) {
      nextBoard = await Board.findOne({
        projectId: task.projectId,
        status: req.body.status,
      });

      if (!nextBoard) {
        throw new ApiError(400, `No ${req.body.status} board exists in this project`);
      }
    }

    const nextAssignedTo =
      req.body.assignedTo !== undefined ? req.body.assignedTo : task.assignedTo?.toString();
    await ensureAssignableUser(project, nextAssignedTo);

    const updates = {
      ...(req.body.title !== undefined ? { title: req.body.title } : {}),
      ...(req.body.description !== undefined ? { description: req.body.description } : {}),
      ...(req.body.priority !== undefined ? { priority: req.body.priority } : {}),
      ...(req.body.dueDate !== undefined ? { dueDate: req.body.dueDate } : {}),
      ...(req.body.assignedTo !== undefined ? { assignedTo: req.body.assignedTo || null } : {}),
      ...(req.body.boardId !== undefined ? { boardId: req.body.boardId } : {}),
    };

    if (nextBoard) {
      updates.boardId = nextBoard._id;
      updates.status = nextBoard.status;
    }

    const updatedTask = await Task.findByIdAndUpdate(task._id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('assignedTo', 'name email role')
      .populate('boardId', 'title status order');

    return sendSuccessResponse(res, {
      message: 'Task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    await getAccessibleProject(task.projectId, req.user._id);

    await Comment.deleteMany({ taskId: task._id });
    await Task.findByIdAndDelete(task._id);

    return sendSuccessResponse(res, {
      message: 'Task deleted successfully',
      data: {},
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};
