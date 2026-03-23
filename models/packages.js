const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const serviceItem = require('./service_item');
const carCategory = require('./car_category');
const packageSchema = new Schema({
  name: { type: String, required: true },
  object_id: { type: String, required: true },
  package_type: {
    type: String,
    enum: ["one_time", "subscription"],
    required: true,
  },
  status: { type: String, required: true },
  valid_for: { type: String },
  description: { type: String, required: true },
  items: [
    {
      item_id: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: serviceItem,
        required: true },
      item_name: { type: String, required: true },
      item_qty: { type: String, required: true },
    },
  ],
  prices: [
    {
      car_type: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: carCategory,
        required: true 
      },
      price: { type: String, required: true },
    },
  ],
  isAppEnabled:{ 
    type: String,
    enum: ["No", "Yes"]
  },
}, { timestamps: true });

module.exports = mongoose.model("Package", packageSchema, "packages");
