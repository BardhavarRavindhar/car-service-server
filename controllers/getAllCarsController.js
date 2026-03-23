const models = require("../models");
const Car = models.Car;
const CarModel = require("../models/car_model");
const CarCategory = require("../models/car_category");
const CarBrand =require("../models/car_brands");
const CustomerCar=require("../models/customer_cars");
const Customer =require("../models/customer");
const express = require('express');
const multer = require('multer');
const uploadBrand = require("../middlewares/upload-brand");
const uploadModel = require("../middlewares/upload-model");
const CustomErrorHandler = require("../services/CustomErrorHandler");

const CarController = {
  async getAllCars(req, res, next) {
    try {
      const cars = await Car.find().populate('brand_id').populate('model_id').populate('fuel_id').populate('category_id').sort('-createdAt');
      if (!cars) {
        console.log("Cars not found 404");
      }
      res.json({ status: true, message: "", data: { cars } });
    } catch (err) {
      console.log("here")
      return next(err);
    }
  },

  async getMyCars(req, res, next) {
    const customerId = req.params.id;
    console.log(customerId)
    try {
      const customer = await Customer.findOne({_id: customerId,"status":"active"});
      if (!customer) {
        return next(CustomErrorHandler.notFound());
      }
      const myCars = await CustomerCar.find({customer_id: customerId,status:"active"}).populate("car_model").sort('-createdAt');
      if (!myCars) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { myCars } });
    } catch (err) {
      return next(err);
    }
  },

  async getCarType(req, res, next) {
    try {
      console.log("here")
      const carTypes = await CarCategory.find();
      if (!carTypes) {
        console.log("Car Type not found 404");
      }
      res.json({ status: true, message: "", data: {carTypes } });
    } catch (err) {
      console.log(err)
      return next(err);
    }
  },

  async getAllCarBrands(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      const count = await CarBrand.countDocuments();
      const carbrand = await CarBrand.find().sort('-createdAt').skip(skip).limit(limit);
      if (!carbrand) {
        console.log("Car Type not found 404");
      }
      res.json({ status: true, message: "", data: {carbrand, count } });
    } catch (err) {
      console.log(err)
      return next(err);
    }
  },

  async addNewBrand(req, res) {
     

    // console.log("file")
    // console.log(req.body.logo_image)
    // const x = req.body.logo_image;
    // console.log(req.file)


    try {
      const url = "resources/brand/"
      var ts = Math.round((new Date()).getTime() / 1000);
      await uploadBrand(req, res);
          console.log(req.body);

      // if (req.file == undefined) {
      //   const fileName = "NaN";
      //   return res.status(400).send({ message: "Please upload a file!" });
      // }
      // res.status(200).send({
      //   message: "Uploaded the file successfully:" + req.file.originalname,
      // });
      if (req.file == undefined) {
        let brand = new CarBrand({ name: req.body.name, logo_image: "NaN" });
        let result = await brand.save();
        return res.json({
          status: true,
          message: "successfully added car brand",
          data: result,
        });
      } else {
        const fileName = req.file.originalname
        let brand = new CarBrand({ name: req.body.name, logo_image:  url + fileName });
        let result = await brand.save();
        return res.json({
          status: true,
          message: "successfully added car brand",
          data: result,
        });
      }
    } catch (err) {
      console.log(err)
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },

  async updateBrand(req, res, next) {

    try {
      await uploadBrand(req, res);

      const filterId = req.params.id;

      const directoryUrl = "resources/brand/";

      let logoImageUrl = '';

      let {name, uploadedUrl }= req.body;
      if(uploadedUrl == 'null'){
        uploadedUrl = 'NaN';
      }
      if(req.file) {
        const fileName = req.file.originalname;
        logoImageUrl = directoryUrl+fileName;
      } else {
        logoImageUrl = uploadedUrl;
      }

      const updateBrand = await CarBrand.findByIdAndUpdate({ _id: filterId },
        {
          logo_image:logoImageUrl,
          name: name
        }
        ,{new:true},
        function (err, data) {
          if (err) {
            return res.json({
              status: false,
              message: "error",
              data: err
            });
          }else{
            return res.json({
              status: true,
              message: "successfully updated car brand",
              data: data,
            });
          }
        }
        );
      
    } catch (err) {
      console.log(err);
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },

  async DeleteBrand(req, res) {
    var id = req.params.id;
    CarBrand.findOneAndRemove({ _id: id }, function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "Delete brand",
        data: data,
      });
    });
  },

  async getAllCarModels(req, res, next) {  
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await CarModel.countDocuments();
      const carModels = await CarModel.find({}).populate({path:'car_category'}).populate({path:'car_brand_id'}).skip(skip).limit(limit).sort('-createdAt');
      if (!carModels) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { carModels, count } });
    } catch (err) {
      return next(err);
    }
  },
  async allModelByBrand(req, res, next) {
    try {
    const id = req.params.id;
    const AllModel = await CarModel.find({car_brand_id:id, status:"active"}).populate('car_category').populate('car_brand_id').sort('-createdAt');
    console.log(AllModel);
    if (AllModel.length > 0){
      return res.json({ status: true, message: "Found", data:AllModel });
    } else {
      
   return res.json({ status: false, message: "Data not found.."});
  }
    } catch (err) {
      return next(err);
    }
  },


  async updateCarModel(req, res, next) {
    await uploadModel(req, res);

    let filterId = req.params.id
    const directoryUrl = "resources/model/"
    let logoImageUrl = '';
    const modelName = req.body.name

    let {name,status,car_brand_id,car_category, uploadedUrl }= req.body;
    if(uploadedUrl == 'null'){
      console.log('null', uploadedUrl);
      uploadedUrl = 'NaN'
    }
  
    try {
      if (req.file) {
        const fileName = req.file.originalname;
        logoImageUrl = directoryUrl+fileName;
      }
      else{
        
        logoImageUrl = uploadedUrl;
      }
    
      let updateModel = CarModel.findByIdAndUpdate({ _id: filterId }, {
        logo_image:logoImageUrl,
        name,
        status,
        car_category:car_category,
        car_brand_id:car_brand_id
      },{new:true});
      updateModel.exec(function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err
          });
        }else{
          return res.json({
            status: true,
            message: "successfully updated car model",
            data: data,
          });
        }
      });
     
    } catch (err) {
      console.log(err)
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  async addCarModel(req, res, next) {
     try {
      await uploadModel(req, res);
      let name1 = req.body.name;

      const exist = await CarModel.exists({ name: name1.trim() });
      if (exist) {
        return next(
          CustomErrorHandler.alreadyExist(
            "Car Model already exist with this name."
          )
        );
      }


      const url = "resources/model/"

      var ts = Math.round((new Date()).getTime() / 1000);
      // const exist = await CarModel.exists({ name: name1.trim() });
      if (req.file == undefined) {

        const { name, status, car_brand_id,car_category } = req.body;
        let model = new CarModel({ name, status,car_brand_id:car_brand_id,car_category ,logo_image: "NaN" });
        let result = await model.save();
        console.log(req.file)
        return res.json({
          status: true,
          message: "successfully added car model",
          data: result,
        });
      } else {
        const fileName = req.file.originalname
        const { name, status, car_brand_id,car_category } = req.body;
        let model = new CarModel({ name, status,car_brand_id:car_brand_id ,car_category, logo_image: url  + fileName });
        let result = await model.save();
        return res.json({
          status: true,
          message: "successfully added car model",
          data: result,
        });
      }
    } catch (err) {
      console.log(err)
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
};

module.exports = CarController;
