const mongoose = require("mongoose");
const localityId = require("./localities");


const freedemo = new mongoose.Schema({
    name: String,
    locality_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: localityId,
    },
    other_locality: { type: String },
    status: {
        type: String,
        enum: ["Pending", "Complete"],
        default: "Pending"
    },
    contact: { type: Number },
    deviceToken: { type: String },
    demo_date: { type: Date },
    demo_time: { type: String },
    createdDate: {
        type: Date,
        default: Date.now,
    },

});

module.exports = mongoose.model("freeDemo", freedemo);