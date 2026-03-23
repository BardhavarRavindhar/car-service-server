const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const customer = require("./customer");
const customerCar = require('./customer_cars');
const subscriptionsSchema = new Schema(
    {
        object_id: { type: String },
        user_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: customer
        },
        user_car_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: customerCar
        },
        item_id: { type: String },
        item_name: { type: Object },
        //subscription_id: { type: String, required: true },
        renewal_count: { type: Number, default: 0 },
        subscription_type: { type: String },
        date: [
            {
                quantity: { type: Number },
                unit_price: { type: Number },
                discount_per: { type: Number },
                tax_id: { type: String },
                tax_percent: { type: Number },
                total_amount: { type: Number },
                start_date: { type: Date },
                end_date: { type: Date },
                payment_date: { type: Date },
                order_id: { type: String },
                payment_status: { type: String, enum: ['Pending', 'Done'], default: 'Pending' },
                plans_type: { type: String , enum: ['monthly', 'quarterly', 'half_yearly', 'annually'], default: 'monthly'},
            },
        ],
        created_by: { type: String },
        updated_by: { type: String },
        close_subscription: { type: String, enum: ['OPEN', 'CLOSE'], default: 'OPEN'},
    },
    { timestamps: true }
);

module.exports = mongoose.model('Subscription', subscriptionsSchema);
