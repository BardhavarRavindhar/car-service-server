const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const subscriptions = require('./subscriptions');
const orders = require('./orders');
const orderItemsSchema = new Schema({
  order_id: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: orders,
  },
  subscription_id:{
    type: mongoose.Schema.Types.ObjectId,
    ref: subscriptions,
  },
  item_type: { type: String },
  item_id: { type: String },
  item_name: { type: Object },
  start_date: { type: String },
  quantity: { type: Number },
  unit_price: { type: Number },
  discount_per: { type: Number },
  tax_id: { type: String },
  tax_percent: { type: Number },
  total_amount: { type: Number },
  selected_variant: [
    {
      name: { type: String },
    },
  ],
  terms_and_condition_url: []
});

module.exports = mongoose.model("OrderItems", orderItemsSchema);
