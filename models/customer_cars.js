const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const customer = require("./customer");
const carModel = require("./car_model");
const client = require("./client");
const localities = require("./localities");
const customerCarsSchema = new Schema(
  {
    customer_id: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: customer 
    },
    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: client
    },
    hub_name: { type: String  },
    hub_id: { type: mongoose.Schema.Types.ObjectId,
      ref: localities
        },
    object_id: { type: String },
    car_id: { type: String },
    car_type: { type: String },
    car_model: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: carModel 
    },
    color: { type: String },
    parking_number:{ type: String },
    interior_day: {type: String},
    interior_slot: {type: String},
    exterior_slot: {type: String},
    comments:{ type: String },
    registration_number: { type: String },
    insurance_exp_date: { type: String },
    pollution_exp_date: { type: String },
    service_due_date: { type: String },
    service_due_km: { type: String },
    km_driven: { type: String },
    tire_rotation_due_kms: { type: String },
    image_path: { type: String },
    status: { type: String },
    created_by: { type: String },
    updated_by: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomerCars", customerCarsSchema);
