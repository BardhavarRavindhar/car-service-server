const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const categorySchema = new Schema(
  {
    name: { type: String, required: true },
    logo_image: [],
    type: {type : String},
    description: { type: String },
    sequence_number: {type: Number},
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    }
  },
  { timestamps: true }
);

const category = mongoose.model("category", categorySchema);
module.exports = category;
