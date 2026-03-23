const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const B2C_Client = require("./b2c_client");

const customerSchema = new Schema(
  {
    user_id: { type: String },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, default: "customer" },
    contact: { type: Number, required: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
    b2c_clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: B2C_Client
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema, "customers");
