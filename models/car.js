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
//console.log(config);
const car_brand = require("./car_brands");
const car_category = require("./car_category");
const car_fuel = require("./car_fuel");
const car_model = require("./car_model");
const CarSchema = new Schema(
  {
    name: { type: String, required: true },

    brand_id: {
      type: mongoose.Schema.Types.ObjectId,
      //ref: "Car_brands",
      ref: car_brand,
      required: true,
    },

    model_id: {
      type: mongoose.Schema.Types.ObjectId,
      //ref: "Car_model",
      ref: car_model,
      required: true,
    },

    fuel_id: {
      type: mongoose.Schema.Types.ObjectId,
      //ref: "Car_Fuel ",
      ref: car_fuel,
      required: true,
    },

    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      //ref: "Car_category ",
      ref: car_category,
      required: true,
    },
    VarientName: { type: String, required: true },

    status: {
      type: String,
      enum: ["NEW", "STATUS"],
      default: "NEW",
    },
  },
  { timestamps: true }
);

const Car = mongoose.model("Car", CarSchema);
module.exports = Car;
