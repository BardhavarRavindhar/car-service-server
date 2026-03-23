const mongoose = require("mongoose");
const user = require("./user");
const orderid= require("./orders")

const Schema = mongoose.Schema;

const AutoIncrement = require("mongoose-sequence")(mongoose);

var notificationSchema = new Schema({
  title: {
    type: String,
  },

  type: {
    type: String,

  },
  message: {
    type: String,

  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref:user

  },
  order_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref:orderid

  },
  status: {
    type: String,
    default: "pending",
  },

  createdDate: {
    type: Date,

    default: Date.now,
  },
});

//module.exports = new mongoose.model('otp',otpSchema);

const Notification = mongoose.model("notification", notificationSchema);
module.exports = Notification;
