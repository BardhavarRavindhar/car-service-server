const mongoose = require("mongoose");
const Schema = mongoose.Schema;
// const company = require('./company');

const serviceItemSchema = new Schema(
  {
    category: {
      type: Object
    },
    company: {
      type: Object
      // type: mongoose.Schema.Types.ObjectId,
      // ref: company
    },
    name: { type: String, required: true },
    status: { type: String, required: true },
    type: { type: String, required: true },
    description: { type: String },
    object_id: { type: String, required: true },
    unit_price: { type: Number },
    created_by: { type: String },
    updated_by: { type: String },
    variation: [],
    brand: { type: String },
    mrp: { type: Number },
    rating: { type: Number },
    sale: {type: Boolean},
    sequence_number: {type: Number},
    images:[],
    serviceList: { type: String }, 
    terms_and_condition: [],
    adhoc_selection_type:{
      type: String,
      enum: ["Checkbox", "Dropdown"],
      // default: "Checkbox",
    },
    adhoc_payment_mode:{
      type: String,
      enum: ["Cod", "Online"],
      default: "Cod",
    },
    adhoc_select_price_mode:{
      type: String,
      enum: ["With Price", "Without Price"],
      default: "With Price",
    },
    dynamic_fields: []
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ServiceItem",
  serviceItemSchema,
  "service_items"
);
