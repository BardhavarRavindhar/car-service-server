const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const  user  = require('./user');

const materialRequestScehma = new Schema(
    {
        supervisor_id : {
            type: mongoose.Schema.Types.ObjectId,
            ref:user
        },
        material_request : [],
        status : {
            type: String,
      enum: ["New", "Inprogress","Ready","Dispatched","Delivered"],
      default: "New",
        },
        date : {type: String},
    },
    { timestamps: true }
);

const Material_request = mongoose.model("Material_request", materialRequestScehma);
module.exports = Material_request;