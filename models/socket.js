const mongoose = require('mongoose');
const Schema = mongoose.Schema;

var  socketSchema = new Schema({
    
    socketId: {
        type:String,
    },
    userId: {
        type:String,
    },
    userType: {
        type: String
    },
    
});

const socket = mongoose.model("Socket", socketSchema);
module.exports = socket;
