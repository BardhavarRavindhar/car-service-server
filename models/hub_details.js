const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const locality = require("./localities");
const client = require("./client");

const hubDetailSchema = new Schema(
    {
    client_id: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: client 
      },      
    object_id: { type: String },
      hub_address: { type: String },
      floor: { type: String },
      number_of_parking: { type: String },
      description:{ type: String },
      locality_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: locality
      },
      other_locality:{ type: String},
      locality_name: { type: String },
    },
    { timestamps: true }
);


module.exports = mongoose.model("Hubdetail", hubDetailSchema);