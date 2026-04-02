const Project = require('../models/Project');
const ApiError = require('./ApiError');

const getAccessibleProject = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }],
  });

  if (!project) {
    throw new ApiError(404, 'Project not found or access denied');
  }

  return project;
};

const ensureProjectOwner = (project, userId) => {
  if (project.owner.toString() !== userId.toString()) {
    throw new ApiError(403, 'Only the project owner can perform this action');
  }
};

module.exports = {
  getAccessibleProject,
  ensureProjectOwner,
};
