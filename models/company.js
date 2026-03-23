const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const companySchema = new Schema(
  {
    name: { type: String, required: true },
    logo_image: [],
    sequence_number: {type: Number},
    service_number: {type: Number},
    email: { type: String, required: true },
    description: { type: String},
    type: {type : String},
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    terms_and_condition_url: []
  },
  { timestamps: true }
);

const company = mongoose.model("company", companySchema);
module.exports = company;
