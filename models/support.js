const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const customer = require("./customer");
const customerCar = require('./customer_cars');
const user = require("./user");
const customer_address = require('./customer_address');
const supportSchema = new Schema(
    {
        object_id: { type: String },
        customer_id: { 
            type: mongoose.Schema.Types.ObjectId,
            ref: customer
        },
        customer_car_id: { 
            type: mongoose.Schema.Types.ObjectId,
            ref: customerCar 
        },
        user_id:{
            type: mongoose.Schema.Types.ObjectId,
            ref: user
        },
        contact: { type: Number},
        locality_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: customer_address
        },
        problem: { type: String },
        comment: { type: String },
        status: { type: String, enum: ["Open", "InProgress","Resolved"], required: true },
        created_by: { type: String },
        updated_by: { type: String },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Support', supportSchema);
