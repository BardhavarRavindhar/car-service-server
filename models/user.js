const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const locality = require("./localities");
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true },
    password: { type: String},
    role: { type: String, default: "customer" },
    contact: { type: Number, required: true },
    address: { type: String },
    fcm_token: { type: String },
    reg_token: { type: String },
    resetLink: { data: String, default: "" },
    status:{type:String, enum:["Active","Inactive"], default: "Active"},
    locality_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: locality
    },
    locality_name: [] ,
    operation_type: {type:String, enum:["B2B","B2C"], default: "B2C"},
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema, "users");
