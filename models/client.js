const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const clientSchema = new Schema({
    user_id: {type: String},
    name: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, default: "client" },
    contact: { type: Number, required: true },
    status:{type:String, enum:["active","inactive"], default: "active"},
    GSTIN : {type: String},
    registered_name: {type: String},
    visible_name: {type: String},
    CIN : {type: String},
    client_logo : {type: String},
},
    { timestamps: true }
);

module.exports = mongoose.model("Client", clientSchema, "clients");