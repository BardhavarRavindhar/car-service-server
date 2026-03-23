const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const product_categorySchema = new Schema(
  {
    name: { type: String, required: true },
    logo_image: [{imgUrl : {type: String}, thumbUrl: {type: String}}],
    sequence_number: {type: Number},
    status: {
      type: String,
      enum: ["active", "Inactive"],
      default: "active",
    },
    colors: []
  },
  { timestamps: true }
);

const adhoc_category = mongoose.model("product_category", product_categorySchema);
module.exports = adhoc_category;
