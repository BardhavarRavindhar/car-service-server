const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const b2c_clientSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    contact: { type: Number, required: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    client_logo: { type: String },
    locality: [],
},
    { timestamps: true }
);

module.exports = mongoose.model("B2C_Client", b2c_clientSchema, "b2c_clients");