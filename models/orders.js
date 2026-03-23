const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const customer = require('./customer');
const locality = require("./localities");

const customerCar = require('./customer_cars');
const customerAddress = require('./customer_address');
const subscriptions = require('./subscriptions');
const orderSchema = new Schema(
    {
        object_id: { type: String },
        customer_id: {
            type: Object,
            // type: mongoose.Schema.Types.ObjectId,
            // ref: customer
        },
        customer_car_id: {
            type: Object,
            // type: mongoose.Schema.Types.ObjectId,
            // ref: customerCar
        },
        customer_car_no: { type: String },
        customer_address: {
            type: Object,
            // type: mongoose.Schema.Types.ObjectId,
            // ref: customerAddress
        },
        user_id: { type: Object },
        order_type: { type: String },
        order_type_json: {
            type: Object
        },
        order_amount: { type: Number },
        coupon_code: { type: String },
        order_id: {type: String},
        total_discount: { type: Number },
        tax_amount: { type: Number },
        wallet_amount: { type: Number },
        payable_amount: { type: Number },
        gst_percentage: { type: Number },
        gst_value: { type: Number},
        paytm_token:{type: String },
        paytm_response_code:{type: String },
        paytm_status:{type: String },
        transaction_id:{type: String },
        payment_mode: { type: String, enum: ['cod', 'online', 'Third-Party'] },
        order_status: { type: String, enum: ['Pending', 'Received','Cancelled','Done'],default: 'Pending'},
        payment_status: { type: String, enum: ['Pending', 'Done'] },
        invoice_number: { type: Number, default: null },
        invoice_status: { type: String, enum: ['Pending', 'Sent'], default: 'Pending' },
        invoice_path: { type: String, default: null },
        unit_price: {type: Number},
        razorpay_txn_id:{type: String },
        // customer_name: { type: String },
        // customer_contact: { type: Number },
        created_by: { type: String },
        updated_by: { type: String },
        customer_locality_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: locality
          },
        // subscription: {
        //     type: mongoose.Schema.Types.ObjectId,
        //     ref: 'Subscription',
        // },
        is_deleted: { type: String, enum: ['YES', 'NO']},
        // is_deleted: { type: String, enum: ['YES', 'NO'], default: 'NO' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Orders', orderSchema);
