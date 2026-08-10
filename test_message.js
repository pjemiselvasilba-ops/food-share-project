const mongoose = require('mongoose');
const Message = require('./backend/models/Message');
require('dotenv').config();

async function testMessage() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/food-share');
    console.log('✅ Connected to MongoDB');

    // Create a test message between the two users
    const senderId = '6a5107417fbc3ab1db97fbf6'; // Donor
    const receiverId = '6a5107ba7fbc3ab1db97fc06'; // NGO
    
    const roomId = Message.getRoomId(senderId, receiverId);
    
    const message = await Message.create({
      senderId,
      receiverId,
      roomId,
      message: 'Test message from Donor to NGO',
      read: false
    });

    console.log('✅ Message created:', message);

    // Now query it back
    const retrievedMsg = await Message.findById(message._id)
      .populate('senderId', '_id name role')
      .populate('receiverId', '_id name role');
    
    console.log('✅ Message retrieved with populated fields:');
    console.log(JSON.stringify(retrievedMsg, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

testMessage();
