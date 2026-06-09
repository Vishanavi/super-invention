const Task = require('../models/Task');

const getTasks = async (userId, query) => {
  const {
    page = 1,
    limit = 10,
    status,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = query;

  const filter = { createdBy: userId };

  if (status) filter.status = status;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sortOptions).skip(skip).limit(limitNum),
    Task.countDocuments(filter),
  ]);

  return {
    tasks,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      hasNextPage: pageNum < Math.ceil(total / limitNum),
      hasPrevPage: pageNum > 1,
    },
  };
};

const getTaskById = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, createdBy: userId });
  if (!task) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }
  return task;
};

const createTask = async (userId, taskData) => {
  const task = await Task.create({ ...taskData, createdBy: userId });
  return task;
};

const updateTask = async (taskId, userId, updateData) => {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, createdBy: userId },
    updateData,
    { new: true, runValidators: true }
  );
  if (!task) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }
  return task;
};

const deleteTask = async (taskId, userId) => {
  const task = await Task.findOneAndDelete({ _id: taskId, createdBy: userId });
  if (!task) {
    const error = new Error('Task not found.');
    error.statusCode = 404;
    throw error;
  }
  return task;
};

module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };