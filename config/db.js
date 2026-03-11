const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000, 
            socketTimeoutMS: 45000,
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB Connection Error: ${error.message}`);
        console.log('\nTroubleshooting tips:');
        console.log('1. Ensure your current IP address is whitelisted in MongoDB Atlas.');
        console.log('2. Check if your MONGO_URI in .env is correct.');
        console.log('3. Ensure you have a stable internet connection.\n');
        process.exit(1);
    }
};

module.exports = connectDB;
