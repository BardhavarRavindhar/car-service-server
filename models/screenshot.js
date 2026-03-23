const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const customerId = require("./customer");
const orders = require('./orders');

const screenshotSchema  = new Schema(
  {
    order_id: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: orders,
    },
    customer_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: customerId,
    },
    payment_img: {type: String},
    status: {
      type: String,
      enum: ["NEW", "STATUS"],
      default: "NEW",
    },
  },
  { timestamps: true }
);

const screenshot = mongoose.model("upload_screenshot", screenshotSchema);
module.exports = screenshot;