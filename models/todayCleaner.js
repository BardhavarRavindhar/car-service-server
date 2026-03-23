const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const customerCar = require('./customer_cars');
const user = require("./user");
const dailyCarClean = require("./daily_cleaning_check");

const todayCleanerScehma = new Schema(
{
    cleaner_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: user
    },
    date: {
        type: String
    },
    client_cars : [],
    cleaner_status : {
        type: String, enum: ['Assign', 'Unassign'], default: 'Unassign'
    },
    locality_name:[],
    
},
    { timestamps: true }
);

module.exports = mongoose.model('TodayCleaner', todayCleanerScehma);