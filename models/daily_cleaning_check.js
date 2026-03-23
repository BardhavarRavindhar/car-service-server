const { boolean } = require('joi');
const mongoose = require('mongoose');
const customerCars = require('./customer_cars');
const Schema = mongoose.Schema;
const user = require('./user');
const orderid = require('./orders');
const customer = require('./customer');
const client = require('./client');

const cleaningCheckSchema = new Schema (
    {

        exterior : {type : Boolean,
        default : false
            },
        interior : {type : Boolean,
        default : false
        },
        vacuum : {type : Boolean},
        verify: {type : Boolean},
        image_sent : {type : Boolean},
        video_image : {type : String},
        date: {type : String},
        cleaning_time: {type :String},
        verification_time : {type :String},
        customer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref:customer
          },
        customerCars: {
            type: mongoose.Schema.Types.ObjectId,
            ref:customerCars
        },
        cleaner_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: user
        },
        signature : {type : String},
        verified_by: {type : String},
        car_remark: {type : String},
        car_remark_bool : {type : Boolean},
    } ,
        {timestamps: true}
);

const CleaningCheck = mongoose.model("CleaningCheck", cleaningCheckSchema);

module.exports = CleaningCheck;