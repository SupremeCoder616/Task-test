const app = require('./src/app');
const connectDatabase = require('./src/config/database');
const env = require('./src/config/env');

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(env.port, () => {
      // Keep startup logging minimal and useful in production logs.
      console.log(`Server listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
