const mongoose = require('mongoose');
const env = require('./env');

const connectDatabase = async () => {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });
};

module.exports = connectDatabase;
