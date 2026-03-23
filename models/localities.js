const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const localitiesSchema = new Schema({
  name: { type: String, required: true },
  address: { type: String, required: true },
  status: { type: String, enum: ["active", "inactive"], required: true },
  locality_type: {
    type: String,
    enum: ["society", "hub"],
    required: true,
  },
  object_id: { type: String, required: true },
  lat_long: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  city: { type: String, required: true },
  total_no_of_parkings: { type: String },
  parkings: [
    {
      area_name: { type: String, },
      description: { type: String, },
      no_of_parking: { type: String, },
    },
  ],
});

module.exports = mongoose.model("Localities", localitiesSchema);
