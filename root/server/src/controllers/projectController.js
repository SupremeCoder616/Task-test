const Board = require('../models/Board');
const Comment = require('../models/Comment');
const Project = require('../models/Project');
const Task = require('../models/Task');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { getAccessibleProject, ensureProjectOwner } = require('../utils/access');
const { sendSuccessResponse } = require('../utils/apiResponse');
const { getPagination, buildPaginationMeta } = require('../utils/query');

const DEFAULT_BOARDS = [
  { title: 'Todo', status: 'todo', order: 1 },
  { title: 'In Progress', status: 'in-progress', order: 2 },
  { title: 'Done', status: 'done', order: 3 },
];

const getProjects = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const search = req.query.search?.trim();

    const filter = {
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    };

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('owner', 'name email role')
        .populate('members', 'name email role')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    return sendSuccessResponse(res, {
      data: projects,
      meta: buildPaginationMeta({ total, page, limit }),
    });
  } catch (error) {
    return next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(req.params.id, req.user._id);

    const [boards, tasksCount] = await Promise.all([
      Board.find({ projectId: project._id }).sort({ order: 1 }),
      Task.countDocuments({ projectId: project._id }),
    ]);

    const populatedProject = await Project.findById(project._id)
      .populate('owner', 'name email role')
      .populate('members', 'name email role');

    return sendSuccessResponse(res, {
      data: {
        ...populatedProject.toObject(),
        boards,
        tasksCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    const project = await Project.create({
      title,
      description,
      owner: req.user._id,
      members: [req.user._id],
    });

    await Board.insertMany(
      DEFAULT_BOARDS.map((board) => ({
        ...board,
        projectId: project._id,
      })),
    );

    const createdProject = await Project.findById(project._id)
      .populate('owner', 'name email role')
      .populate('members', 'name email role');

    return sendSuccessResponse(res, {
      statusCode: 201,
      message: 'Project created successfully',
      data: createdProject,
    });
  } catch (error) {
    return next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(req.params.id, req.user._id);
    ensureProjectOwner(project, req.user._id);

    const updates = {};

    if (req.body.title !== undefined) {
      updates.title = req.body.title;
    }

    if (req.body.description !== undefined) {
      updates.description = req.body.description;
    }

    const updatedProject = await Project.findByIdAndUpdate(project._id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('owner', 'name email role')
      .populate('members', 'name email role');

    return sendSuccessResponse(res, {
      message: 'Project updated successfully',
      data: updatedProject,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(req.params.id, req.user._id);
    ensureProjectOwner(project, req.user._id);

    await Promise.all([
      Project.findByIdAndDelete(project._id),
      Board.deleteMany({ projectId: project._id }),
      Task.deleteMany({ projectId: project._id }),
      Comment.deleteMany({ projectId: project._id }),
    ]);

    return sendSuccessResponse(res, {
      message: 'Project deleted successfully',
      data: {},
    });
  } catch (error) {
    return next(error);
  }
};

const inviteMember = async (req, res, next) => {
  try {
    const project = await getAccessibleProject(req.params.id, req.user._id);
    ensureProjectOwner(project, req.user._id);

    const { email, userId } = req.body;
    const lookup = userId ? { _id: userId } : { email: email.toLowerCase() };
    const user = await User.findOne(lookup);

    if (!user) {
      throw new ApiError(404, 'User to invite was not found');
    }

    if (project.owner.toString() === user._id.toString()) {
      throw new ApiError(400, 'Project owner is already part of the project');
    }

    const memberIds = project.members.map((memberId) => memberId.toString());

    if (memberIds.includes(user._id.toString())) {
      throw new ApiError(409, 'User is already a project member');
    }

    project.members.push(user._id);
    await project.save();

    const updatedProject = await Project.findById(project._id)
      .populate('owner', 'name email role')
      .populate('members', 'name email role');

    return sendSuccessResponse(res, {
      message: 'Member invited successfully',
      data: updatedProject,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  inviteMember,
};
