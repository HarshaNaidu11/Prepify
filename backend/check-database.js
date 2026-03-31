const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📍 Database: ${conn.connection.name}`);
    console.log(`📂 Data Location: MongoDB data directory`);
    console.log(`🔗 Connection String: ${process.env.MONGODB_URI}`);
    
    // Show all collections
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📋 Available Collections: ${collections.map(c => c.name).join(', ')}`);
    
    // Count users
    const User = require('./models/User');
    const userCount = await User.countDocuments();
    console.log(`👥 Total Users: ${userCount}`);
    
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
  }
};

connectDB().then(() => {
  process.exit(0);
}).catch(() => {
  process.exit(1);
});
