const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const carCategory = require('./car_category');
const packages = require("./packages");
const subscriptionPlansSchema = new Schema({

    package_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: packages
    },

    annually: [
        {
            car_type: {
                type: mongoose.Schema.Types.ObjectId,
                ref: carCategory,
                required: true
            },
            price: { type: String, required: true },
        },
    ],
    half_yearly: [
        {
            car_type: {
                type: mongoose.Schema.Types.ObjectId,
                ref: carCategory,
                required: true
            },
            price: { type: String, required: true },
        },
    ],
    quarterly: [
        {
            car_type: {
                type: mongoose.Schema.Types.ObjectId,
                ref: carCategory,
                required: true
            },
            price: { type: String, required: true },
        },
    ],
    monthly: [
        {
            car_type: {
                type: mongoose.Schema.Types.ObjectId,
                ref: carCategory,
                required: true
            },
            price: { type: String, required: true },
        },
    ],
}, { timestamps: true });

module.exports = mongoose.model("SubscriptionPlans", subscriptionPlansSchema, "subscriptionPlans");
