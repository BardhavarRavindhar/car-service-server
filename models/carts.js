const mongoose = require("mongoose");
const serviceItem = require("./service_item");
const customerId = require("./customer");

const CartSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: customerId,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: serviceItem,
  },
  quantity: { type: Number, default: 1 },
  createdDate: {
    type: Date,
    default: Date.now,
  },
  selected_variant: [
    // {
    //   name: { type: String },
    // },
  ],
});

module.exports = mongoose.model("Cart", CartSchema);
