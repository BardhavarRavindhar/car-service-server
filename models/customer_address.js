const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const locality = require("./localities");
const customer = require("./customer");
const customerAddressSchema = new Schema(
  {
    customer_id: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: customer 
    },
    object_id: { type: String },
    tower: { type: String },
    flat: { type: String },
    address: { type: String },
    address_name: { type: String },
    locality_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: locality
    },
    other_locality:{ type: String},
    locality_name: { type: String },
    // locality_id: { type: String },
    // locality_name:{ type: String },
    status: { type: String },
    created_by: { type: String },
    updated_by: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomerAddress", customerAddressSchema);
