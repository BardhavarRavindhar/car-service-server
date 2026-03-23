const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const customer = require('./customer');
const customerCar = require('./customer_cars');
const customerAddress = require('./customer_address');
const locality = require("./localities");

const addonSchema = new Schema({
  customer_id: {
    type: Object
  },
  customer_car_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: customerCar
  },
  car_model:{
    type: Object
  },
  customer_locality_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: locality
  },
  addon_name: { type: String },
  addon_type: {
    type: String,
    // enum: ["one_time", "1 Year", "6 Month"],
    required: true,
  },
  status: { type: String, default: 'active' },
  description: { type: String },
  unit_price: { type: Number },
  service_number: { type: Number },
  addon_id: {type: String},
  payment_mode: { type: String, enum: ['cod', 'online'] },
  order_status: { type: String, enum: ['Pending', 'Received','Cancelled','Done'],default: 'Pending'},
  payment_status: { type: String, enum: ['Pending', 'Done'] },
  invoice_number: { type: Number, default: null },
  invoice_status: { type: String, enum: ['Pending', 'Sent'], default: 'Pending' },
  invoice_path: { type: String, default: null },
  txn_id:{type: String },
  start_date: { type: Date },
  end_date: { type: Date },
  gst_value: {type: Number},
  gst_percentage: {type: Number},
  registration_number: {type: String},
  dynamic_values: [],
  category: {type: Object},
  company: {type: Object}
   
}, {timestamps: true});

module.exports = mongoose.model("Addon", addonSchema, "addon");
