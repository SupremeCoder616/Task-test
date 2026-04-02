const Board = require('../models/Board');
const Task = require('../models/Task');
const { getAccessibleProject, ensureProjectOwner } = require('../utils/access');
const ApiError = require('../utils/ApiError');
const { sendSuccessResponse } = require('../utils/apiResponse');

const createBoard = async (req, res, next) => {
  try {
    const { title, status, projectId, order } = req.body;
    const project = await getAccessibleProject(projectId, req.user._id);
    ensureProjectOwner(project, req.user._id);

    const existingBoard = await Board.findOne({ projectId, status });

    if (existingBoard) {
      throw new ApiError(409, `A ${status} board already exists for this project`);
    }

    const board = await Board.create({
      title,
      status,
      projectId,
      order,
    });

    return sendSuccessResponse(res, {
      statusCode: 201,
      message: 'Board created successfully',
      data: board,
    });
  } catch (error) {
    return next(error);
  }
};

const getBoardsByProject = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(req.params.projectId, req.user._id);

    const [boards, tasks] = await Promise.all([
      Board.find({ projectId: project._id }).sort({ order: 1 }),
      Task.find({ projectId: project._id })
        .populate('assignedTo', 'name email role')
        .sort({ createdAt: -1 }),
    ]);

    const tasksByBoardId = tasks.reduce((accumulator, task) => {
      const key = task.boardId.toString();
      accumulator[key] = accumulator[key] || [];
      accumulator[key].push(task);
      return accumulator;
    }, {});

    const boardPayload = boards.map((board) => ({
      ...board.toObject(),
      tasks: tasksByBoardId[board._id.toString()] || [],
    }));

    return sendSuccessResponse(res, {
      data: boardPayload,
    });
  } catch (error) {
    return next(error);
  }
};

const updateBoard = async (req, res, next) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      throw new ApiError(404, 'Board not found');
    }

    const project = await getAccessibleProject(board.projectId, req.user._id);
    ensureProjectOwner(project, req.user._id);

    if (req.body.status && req.body.status !== board.status) {
      const existingBoard = await Board.findOne({
        projectId: board.projectId,
        status: req.body.status,
        _id: { $ne: board._id },
      });

      if (existingBoard) {
        throw new ApiError(409, `A ${req.body.status} board already exists for this project`);
      }
    }

    const updatedBoard = await Board.findByIdAndUpdate(
      board._id,
      {
        ...(req.body.title !== undefined ? { title: req.body.title } : {}),
        ...(req.body.status !== undefined ? { status: req.body.status } : {}),
        ...(req.body.order !== undefined ? { order: req.body.order } : {}),
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (req.body.status && req.body.status !== board.status) {
      await Task.updateMany({ boardId: board._id }, { status: req.body.status });
    }

    return sendSuccessResponse(res, {
      message: 'Board updated successfully',
      data: updatedBoard,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteBoard = async (req, res, next) => {
  try {
    const board = await Board.findById(req.params.id);

    if (!board) {
      throw new ApiError(404, 'Board not found');
    }

    const project = await getAccessibleProject(board.projectId, req.user._id);
    ensureProjectOwner(project, req.user._id);

    const taskCount = await Task.countDocuments({ boardId: board._id });

    if (taskCount > 0) {
      throw new ApiError(400, 'Move or delete tasks before deleting this board');
    }

    await Board.findByIdAndDelete(board._id);

    return sendSuccessResponse(res, {
      message: 'Board deleted successfully',
      data: {},
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createBoard,
  getBoardsByProject,
  updateBoard,
  deleteBoard,
};
