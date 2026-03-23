const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const AutoIncrement = require('mongoose-sequence')(mongoose);
var  otpSchema = new Schema({
    contact: {
        type: Number,
        required: true
    },
    userId: {
        type:String,
    },
    status:{
        type:String,
        enum: ['Active', 'Inactive']
    },
    otp:{
        type:Number,
    },
    createdDate : { 
        type : Date, 
        default: Date.now 
    }
});
//module.exports = new mongoose.model('otp',otpSchema);
const Otp = mongoose.model("otps", otpSchema);
module.exports = Otp;
