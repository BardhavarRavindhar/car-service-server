const mongoose = require("mongoose");
/*const config = require("../config");
const DB_URL = config.DB_URL;
mongoose.connect(DB_URL, {
  useNewUrlParser: true,
  useCreateIndex: true,
  useUnifiedTopology: true,
  useFindAndModify: true,
});*/
const Schema = mongoose.Schema;

//console.log("car model schema");
const carCategory = require('./car_category');
const carBrand = require('./car_brands');

const car_modelSchema = new Schema(
  {
    name: { type: String, required: true },
    car_category: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: carCategory,
    },
    car_brand_id: { 
      type: mongoose.Schema.Types.ObjectId,
      ref: carBrand,
      required: true 
    },
    logo_image: { type: String},
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const car_model = mongoose.model("car_model", car_modelSchema);
module.exports = car_model;
