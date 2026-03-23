const { date } = require('joi');
const mongoose = require('mongoose');
const  user  = require('./user');
const Schema = mongoose.Schema;
const locality = require('./localities');
const attendanceSchema = new Schema (
    {
        in_time : {type : String},
        out_time: {type : String},
        date : {type : String},
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref:user
        
          },
        hub_name : {
            type: String
        },
        lat : {
            type : String
        },
        long : {
            type : String
        },
        supervisor_id : {
            type: mongoose.Schema.Types.ObjectId,
            ref:user
        },
        remark : {
            type : String
        },
    }, 
    {timestamps : true}
);

const Attendance = mongoose.model("Attendance",attendanceSchema);

module.exports = Attendance;