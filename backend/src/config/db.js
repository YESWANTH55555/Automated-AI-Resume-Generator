const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-resume-generator');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error('\n⚠️  MongoDB is not running or unreachable.');
    console.error('👉 Tip: Start your local MongoDB service, or paste your free MongoDB Atlas connection string in backend/.env as MONGODB_URI.\n');
    process.exit(1);
  }
};

module.exports = connectDB;
