const CustomErrorHandler = require("../services/CustomErrorHandler");
const Joi = require("joi");
const models = require("../models");
const ServiceItem = models.ServiceItem;
const https = require('https');
const JwtService = require("../services/JwtService");
const config = require("../config");
const REFRESH_SECRET = config.REFRESH_SECRET;
const RESET_PASSWORD_KEY = config.RESET_PASSWORD_KEY;
const APP_URL = config.APP_URL;
var moment = require('moment');
const Support = models.Support;
const Addon = models.Addon;
const Category = models.Category;
const Company = models.Company;
const CustomerCars = models.CustomerCars;
const ExcelJS = require('exceljs');
const sharp = require("sharp");
const uploadMultiProduct = require("../middlewares/upload-product");
const uploadAdhocLogo = require("../middlewares/upload-adhoc");
const uploadCategory = require("../middlewares/upload-category");
const uploadCompany = require("../middlewares/upload-company");
const filestream = require('fs');
const fetch = require('node-fetch');
const PaytmChecksum = require("paytmchecksum");
// const o=require('../resources/products')
const serviceItemController = {
  /** Add item/service */

  async addItem(req, res, next) {
    let name1 = req.body.name;
    try {
      const exist = await ServiceItem.exists({ name: name1.trim() });
      if (exist) {
        return next(
          CustomErrorHandler.alreadyExist(
            "This Service-Item already exist in db."
          )
        );
      }
    } catch (err) {
      return next(err);
    }
    const { name, status, type, description,unit_price } = req.body;
    let object_id = "hgfgdtdgdfj";
    const serviceitem = new ServiceItem({
      name: name1,
      status,
      type,
      description,
      object_id,
      unit_price
    });
    try {
      const result = await serviceitem.save();
      console.log(result);
      res.json({
        status: true,
        message: "Item ADD Successfully",
        data: result,
      });
    } catch (err) {
      res.json({
        status: false,
        message: "Item Add Failed",
        data: err,
      });
      return next(err);
    }
  },

  // add-on new Item type  from admin panel
  async addNewItemAdhoc(req, res, next) {
    try {

      await uploadAdhocLogo(req, res);

      const { name, status, type, description, unit_price,adhoc_select_price_mode, adhoc_payment_mode, variation, mrp, sale, rating, sequence_number, adhoc_selection_type, terms_and_condition, dynamic_fields, serviceList, category, company, uploadedUrl} = req.body;
      console.log("adhoc_payment_mode: ", adhoc_payment_mode);
      let object_id = "hgfgdtdgdfj";
      let variationChanged = [];
      if(variation){
        // console.log("variation: ", JSON.parse(variation));
        JSON.parse(variation).map((v)=>{
          variationChanged.push(v);
        });
      }

      let termsAndCondition = [];
      if(terms_and_condition){
        // console.log("terms_and_condition: ", JSON.parse(terms_and_condition));
        JSON.parse(terms_and_condition).map((t)=>{
          termsAndCondition.push(t);
        });
      }

      let dynamicFieldsArray = [];
      if(dynamic_fields){
        JSON.parse(dynamic_fields).map((field)=>{
          dynamicFieldsArray.push(field);
        });
      }

      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
              fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      let newImageUploaded = [];
      // console.log('total files:',files.length);
      // console.log('file:',files);
      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log("for", files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/adhoc/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/adhoc/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/adhoc/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/adhoc/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');
          // console.log(newImageUploaded);
          // add product to database with newuploadedImage
          
          const serviceitem = new ServiceItem({
            name,
            status,
            type,
            description,
            object_id,
            unit_price,
            mrp,
            sale,
            rating,
            adhoc_payment_mode,
            adhoc_select_price_mode,
            sequence_number,
            adhoc_selection_type,
            serviceList,
            variation: variationChanged,
            terms_and_condition: termsAndCondition,
            dynamic_fields: dynamicFieldsArray,
            category: JSON.parse(category),
            company: JSON.parse(company),
            images: newImageUploaded
          });
          try {
            const result = await serviceitem.save();
            // console.log(result);
            return res.json({
              status: true,
              message: " Added Successfully",
              data: result,
            });
          } catch (err) {
            console.log(err);
            return res.json({
              status: false,
              message: " Add Failed",
              data: err,
            });
          }
      }
      else{
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }
    } catch (err) {
      return res.json({
        status: false,
        message: "Item Add Failed",
        data: err,
      });
      // return next(err);
    }
  },
  async updateServiceItemAdhoc(req, res, next) {
    try {
      await uploadAdhocLogo(req, res);
      const filterId = req.params.id;
      let object_id = "hgfgdtdgdfj";
      // console.log(req.file);
      const { name, status, type, description, unit_price, mrp, sale, rating, adhoc_payment_mode,adhoc_select_price_mode, sequence_number, variation, adhoc_selection_type, terms_and_condition, dynamic_fields, serviceList, category, company, existing_images, uploadedUrl} = req.body;
      let variationChanged = [];
      if(variation){
        // console.log("variation: ", JSON.parse(variation));
        JSON.parse(variation).map((v)=>{
          variationChanged.push(v);
        });
      }

      let dynamicFieldsArray = [];
      if(dynamic_fields){
        console.log("dynamic: ", JSON.parse(dynamic_fields));
        JSON.parse(dynamic_fields).map((field)=>{
          dynamicFieldsArray.push(field);
        });
      }

      let termsAndCondition = [];
      if(terms_and_condition){
        // console.log("terms_and_condition: ", JSON.parse(terms_and_condition));
        JSON.parse(terms_and_condition).map((t)=>{
          termsAndCondition.push(t);
        });
      }
      
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
          fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      let newImageUploaded = [];
      if(existing_images){
        JSON.parse(existing_images).map((img)=>{
          newImageUploaded.push(img);
        })
      }
      // console.log('total files:'+files.length);
      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/adhoc/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/adhoc/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/adhoc/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/adhoc/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          // console.log('newImageUploaded');

      }
      
    
      const update_adhoc = ServiceItem.findByIdAndUpdate({ _id: filterId },
        {
              name,
              status,
              type,
              description,
              object_id,
              unit_price,
              mrp,
              sale,
              rating,
              adhoc_payment_mode,
              adhoc_select_price_mode,
              sequence_number,
              adhoc_selection_type,
              variation: variationChanged,
              terms_and_condition: termsAndCondition,
              dynamic_fields: dynamicFieldsArray,
              serviceList,
              category: JSON.parse(category),
              company: JSON.parse(company),
              images:newImageUploaded
        },{new: true}
      );

      update_adhoc.exec(function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err
          });
        }else{
          return res.json({
            status: true,
            message: "updated Adhoc successfully",
            data: data,
          });
        }
      });
    } catch (err) {
      console.log(err);
      return res.json({
        status: false,
        message: "update Failed",
        data: err,
      });
      // return next(err);
    }
  },
  async getAllItemAdhoc(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await ServiceItem.find({type :"Adhoc",status:"active"}).countDocuments();
      const Items = await ServiceItem.find({type :"Adhoc",status:"active"}).sort('-createdAt').skip(skip).limit(limit);
      if (!Items) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { count, Items } });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
      // return next(err);
    }
  },

  // For Admin
  async getAllAdhoc(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await ServiceItem.find({type :"Adhoc"}).countDocuments();
      const Items = await ServiceItem.find({type :"Adhoc"}).sort('-createdAt').skip(skip).limit(limit);
      if (!Items) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { count, Items } });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
      // return next(err);
    }
  },

  async deleteItemAdhoc(req, res) {
    let adhocId = req.params.id;
    try {
      ServiceItem.findOneAndRemove({ _id: adhocId }, function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err,
          });
        }else{
          return res.json({
            status: true,
            message: "Deleted adhoc item",
            data: data,
          });
        }
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },

  // req add on new api from mobile not using

  async reqAddOnNewItem(req, res, next) {
    try {
      
      const { customer_locality_id, addon_name, service_number, addon_type, description, status, price, payment_status, txnId, dynamic_values } = req.body;
      const customerId = req.body.customer_id;
      const registration_number = req.body.car_reg_no;
      const car_model = req.body.car_model;
      const insurance_exp_date = req.body.insurance_exp_date;
      const pollution_exp_date = req.body.pollution_exp_date;
      const color = req.body.color;
      let newOrderId = 'ORDER_' + new Date().getTime();
      let userCarId;

      let currentDate = new Date();
      let expiryDate;
      let duration;
      addon_type = addon_type.trim();
      console.log("addon duration: ", addon_type);
      if(addon_type === '1 Year'){
        duration = 1;
        expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "years");
      }else if(addon_type === '6 Month'){
        duration = 6;
        expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "months");
      }else if(addon_type === '1 Month'){
        duration = 30; 
        expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "days");
      }else{
        duration = 2; 
        expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "days");
      }
      

      const myCar = await CustomerCars.findOne({
        customer_id: customerId._id,
        registration_number: registration_number,
      });
      // console.log(myCar);
      

      let dynamicValuesArray = [];
      if(dynamic_values){
        console.log("dynamic: ", JSON.parse(dynamic_values));
        JSON.parse(dynamic_values).map((val)=>{
          dynamicValuesArray.push(val);
        });
      }

      const addon = new Addon({
        addon_name: addon_name,
        customer_id: customerId,
        customer_car_id: myCar._id,
        customer_locality_id,
        registration_number,
        service_number,
        addon_type,
        description,
        status,
        unit_price: price,
        addon_id: newOrderId,
        payment_status,
        start_date: new Date(),
        end_date: expiryDate,
        txn_id: txnId,
        dynamic_values: dynamicValuesArray
      });
      const result = await addon.save();

      return res.json({
        status: true,
        message: "Data saved successfully",
        data: result
      });
    } catch (err) {
      return res.json({
        status: false,
        message: err,
        data: [],
      });
      // return next(err);
    }
  },
  async updatePaymentStatusReqAddon(req, res, next){
    let { addonId, paymentStatus, txnId} = req.body;
    try {
      let filter = { addon_id: addonId };
      let update = {
        payment_status: paymentStatus,
        txn_id: txnId,
      };

      const addon_updated = await Addon.findOneAndUpdate(filter, update);
      res.json({ status: true, message: "successfully updated",  addon_updated});
    } catch (error) {
      // return next(error);
      return res.json({
        status: false,
        message: "failed",
        data: error,
      });
    }
  },
  async getAllReqAddon(req, res, next){
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      const count = await Addon.countDocuments();
      const result = await Addon.find().populate('customer_car_id').populate('customer_locality_id').skip(skip).limit(limit).sort('-createdAt');
      // console.log(result);
      return res.json({
        status: true,
        message: "all requested addon data",
        data: {count, result},
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
      // return next(err);
    }
  },
  async getAllReqAddonDetails(req, res, next) {
    try {
      const result = await Addon.find().populate('customer_car_id').populate('customer_locality_id');

      // console.log(result, "result");

      // for (var i = 0; i < result.length; i++) {
      //   console.log(result[i].customer_id.name)
      // }
      var workbook = new ExcelJS.Workbook();
      var worksheet = workbook.addWorksheet('My Sheet');
      worksheet.columns = [
        { header: 'Customer Name', key: 'customer_name', width: 32 },
        { header: 'Contact', key: 'contact', width: 32 },
        { header: 'Email', key: 'email', width: 32 },
        { header: 'Address', key: 'address', width: 32 },
        { header: 'Locality', key: 'locality', width: 32 },
        { header: 'Car Model', key: 'car_model_name', width: 32 },
        { header: 'Registartion No', key: 'registration_number', width: 32 },
        { header: 'Addon_type', key: 'addon_type', width: 32 },
        { header: 'Addon_name', key: 'addon_name', width: 32 },
        { header: 'Category', key: 'category', width: 32 },
        { header: 'Company', key: 'company', width: 32 },
        { header: 'Service Number', key: 'service_number', width: 32 },
        { header: 'Unit Price', key: 'price', width: 32 },
        { header: 'Gst Percentage', key: 'gst_percentage', width: 32 },
        { header: 'Gst Value', key: 'gst_value', width: 32 },        
        { header: 'Payment Status', key: 'payment_status', width: 32 },       
       
      ];

      for (var i = 0; i < result.length; i++) {

        // var car_name = "";
        // var car_category = "";

        // console.log(result[i].category , "category");
        // // console.log(result[i].car_model.car_model.name, "Car model");
        // // res.json({car_name});
        // if ( result[i].car_model || result[i].category){
        //   // console.log(result[i].car_model.car_model.name, "Car model");
        //   car_name= result[i].car_model.car_model.name;
        //   car_category = result[i].category.name;
        // } 
          // console.log(result[0].company,"after");

          worksheet.addRow({
             customer_name: result[i].customer_id.name, 
             contact: result[i].customer_id.contact, 
             email: result[i].customer_id.email, 
             address: result[i].customer_locality_id.address,
             locality: result[i].customer_locality_id.name,
             car_model_name: result[i].car_model.car_model.name,
             registration_number: result[i].customer_car_id.registration_number,
             addon_type: result[i].addon_type,
             addon_name: result[i].addon_name,
             category: result[i].category.name,
             company: result[i].company.name,
             service_number: result[i].company.service_number,
             price: result[i].unit_price,
             gst_percentage: result[i].gst_percentage,
             gst_value: result[i].gst_value,
             payment_status: result[i].payment_status,

           }).alignment = { vertical: 'top', horizontal: 'left' };
      }

      var filename = new Date().toISOString().slice(0, 10);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader("Content-Disposition", "attachment; filename=" + "Report.xlsx");
      workbook.xlsx.write(res)
        .then(function (data) {
          res.end();
          console.log('File write done........');
        });
    }
    catch (err) {
      return next(err);
    }
  },
  async getReqAddonByUser(req, res, next) {
    const customerId = req.params.id;
    console.log(customerId);
    try {
      const myReqAddon = await Addon.find({ 
        "customer_id._id": customerId
      }).populate('customer_car_id').populate('customer_locality_id').sort("-createdAt");
      if (!myReqAddon) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { myReqAddon } });
    } catch (err) {
      // return next(err);
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async deleteReqAddon(req, res) {
    let addonId = req.params.id;
    try {
      Addon.findOneAndRemove({ _id: addonId }, function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err,
          });
        }else{
          return res.json({
            status: true,
            message: "Deleted addon-Item",
            data: data,
          });
        }
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },

  // add category of any type like Product/Adhoc
  async addCategory(req, res, next){
    try{
      await uploadCategory(req, res);
      const { name, status, sequence_number, description, type, uploadedUrl} = req.body;
      let newImageUploaded = [];
      
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
              fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];

      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log("for", files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/category/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/category/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/category/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/category/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');
          
          const add_category = new Category({
            name, 
            logo_image: newImageUploaded, 
            type, 
            description,
            status, 
            sequence_number,
          });
          try {

            const result = await add_category.save();
            // console.log(result);
            res.json({
              status: true,
              message: " Added Successfully",
              data: result,
            });
          } catch (err) {
            // console.log(err);
            return res.json({
              status: false,
              message: " Add Failed",
              data: err,
            });
          }
      }
      else{
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }
      
    }catch(err){
      // console.log(err);
      return res.json({
        status: false,
        message: "Category Add Failed",
        data: err,
      });
    }
  },
  async getCategoryById(req, res) {
    try {
      let categoryId = req.params.id;
      var category = await Category.findOne({"_id": categoryId});
      if (!category) {
        return next(CustomErrorHandler.notFound());
      }
      return res.json({status: true, msg: 'category data', data:category});
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async getCategoryByName(req, res) {
    try {
      let categoryName = req.params.name;
      var category = await Category.find({name: { $regex:categoryName, $options:"i" }});
      if (!category) {
        return next(CustomErrorHandler.notFound());
      }
      return res.json({success: true, msg: 'category data', data:category});
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async updateCategory(req, res, next) {
    try {
      await uploadCategory(req, res);
      const filterId = req.params.id;

      let newImageUploaded = [];
      const {name, uploadedUrl, description, existing_image, status, type, sequence_number} = req.body;

      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
          fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      if(existing_image){
        JSON.parse(existing_image).map((img)=>{
          newImageUploaded.push(img);
        })
      }

      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/category/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/category/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/category/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/category/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 

      }

      const update_category = Category.findByIdAndUpdate({ _id: filterId },
        {
          logo_image: newImageUploaded,
          name,
          type,
          description,
          sequence_number,
          status,
        },{new: true}
      );
      update_category.exec(function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err
          });
        }else{
          return res.json({
            status: true,
            message: "updated Category successfully",
            data: data,
          });
        }
      });
    }catch(err){
      // console.log(err);
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  async deleteCategory(req, res) {
    let categoryId = req.params.id;
    try {
      Category.findOneAndRemove({ _id: categoryId }, function (err, data) {
        if (err) throw err;
        return res.json({
          status: true,
          message: "Deleted successfully",
          data: data,
        });
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  // for admin panel
  async getAllCategory(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Category.countDocuments();
      const result = await Category.find().sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", count, data: result });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  // for mobile
  async getAllAdhocCategory(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Category.find({type: "Adhoc",status:"Active"}).countDocuments();
      const result = await Category.find({type: "Adhoc",status:"Active"}).sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", count, data: result });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async getAllProductCategory(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Category.find({type: "Product",status:"Active"}).countDocuments();
      const result = await Category.find({type: "Product",status:"Active"}).sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", count, data: result });
    } catch (err) {
      return res.json({success: false, msg: 'failed', data:err});
    }
  },

  // adhoc company
  async addCompany(req, res, next){
    try{
      await uploadCompany(req, res);
      const { name, status, email, sequence_number, description, type, service_number, terms_and_condition_url, uploadedUrl} = req.body;

      let termsAndConditionUrl = [];
      if(terms_and_condition_url){
        console.log("terms_and_condition: ", JSON.parse(terms_and_condition_url));
        JSON.parse(terms_and_condition_url).map((u)=>{
          termsAndConditionUrl.push(u);
        });
      }
      let newImageUploaded = [];
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
              fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];

      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log("for", files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/company/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/company/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/company/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/company/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');
          
          const add_company = new Company({
            name, 
            email,
            service_number, 
            logo_image: newImageUploaded, 
            type, 
            description,
            status, 
            sequence_number,
            terms_and_condition_url: termsAndConditionUrl
          });
          try {
            const result = await add_company.save();
            // console.log(result);
            res.json({
              status: true,
              message: " Added Successfully",
              data: result,
            });
          } catch (err) {
            // console.log(err);
            return res.json({
              status: false,
              message: " Add Failed",
              data: err,
            });
          }
      }
      else{
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }
      
      
    }catch(err){
      console.log(err);
      return res.json({
        status: false,
        message: "Company Add Failed",
        data: err,
      });
    }
  },
  async getAllCompany(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Company.countDocuments();
      const result = await Company.find().sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", count, data: result });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async getCompanyById(req, res) {
    try {
      let companyId = req.params.id;
      var company = await Company.findOne({"_id": companyId});
      if (!company) {
        return next(CustomErrorHandler.notFound());
      }
      return res.json({status: true, msg: 'company data', data:company});
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async getCompanyByName(req, res) {
    try {
      let companyName = req.params.name;
      var company = await Company.find({name: { $regex:companyName, $options:"i" }});
      if (!company) {
        return next(CustomErrorHandler.notFound());
      }
      return res.json({status: true, msg: 'company data', data:company});
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async updateCompany(req, res, next) {
    try {
      await uploadCompany(req, res);
      const filterId = req.params.id;

      let newImageUploaded = [];
      const {name, email, uploadedUrl, status, type, description, sequence_number, service_number, existing_image, terms_and_condition_url} = req.body;
      let termsAndConditionUrl = [];
      if(terms_and_condition_url){
        console.log("terms_and_condition: ", JSON.parse(terms_and_condition_url));
        JSON.parse(terms_and_condition_url).map((u)=>{
          termsAndConditionUrl.push(u);
        });
      }
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
          fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      if(existing_image){
        JSON.parse(existing_image).map((img)=>{
          newImageUploaded.push(img);
        })
      }

      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/company/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/company/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/company/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/company/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 

      }

      const update_company = Company.findByIdAndUpdate({ _id: filterId },
        {
          logo_image: newImageUploaded,
          name,
          email,
          service_number,
          type,
          description,
          sequence_number,
          status,
          terms_and_condition_url:termsAndConditionUrl
        },{new: true}
      );
      update_company.exec(function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err
          });
        }else{
          return res.json({
            status: true,
            message: "updated successfully",
            data: data,
          });
        }
      });
    } catch (err) {
      // console.log(err);
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  async deleteCompany(req, res) {
    try {
      let companyId = req.params.id;
      Company.findOneAndRemove({ _id: companyId }, function (err, data) {
        if (err) throw err;
        return res.json({
          status: true,
          message: "Deleted successfully",
          data: data,
        });
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  async getAllAdhocCompany(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Company.find({type: "Adhoc",status:"Active"}).countDocuments();
      const result = await Company.find({type: "Adhoc",status:"Active"}).sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", count, data: result });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },

  /** Get all service/items */
  async getItemByCategoryId(req, res) {
    try {
      let categoryId = req.params.id;
      var category = await ServiceItem.find({"category._id": categoryId});
      if (!category) {
        return next(CustomErrorHandler.notFound());
      }
      return res.json({success: true, msg: 'category item data', data:category});
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },

  async getAllItems(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await ServiceItem.countDocuments();
      const Items = await ServiceItem.find({}).sort({createdAt: -1}).skip(skip).limit(limit);
      if (!Items) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { Items, count } });
    } catch (err) {
      return res.json({
        status: false,
        message: "failed",
        data: err,
      });
    }
  },
  async testProduct(req, res, next) {
    try {
      let Items = await ServiceItem.find({type :"Product",status:"active"});
      
      Items.map(async(p)=>{
        let productId= p._id;
        // console.log("*****", p._id);
      let products = await ServiceItem.findOneAndUpdate({ _id: productId }, {$set: {"sequence_number": 10}});
      })
      
      res.json({ status: true, message: "", data: { Items } });
    } catch (err) {
      return next(err);
    }
  },

  /**Get List of All Products */
   
  async getAllProduct(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await ServiceItem.find({type :"Product",status:"active"}).countDocuments();
      const Items = await ServiceItem.find({type :"Product",status:"active"}).sort({sequence_number: 1}).skip(skip).limit(limit);
      if (!Items) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { Items, count } });
    } catch (err) {
       
      return next(err);
    }
  },

  /** Get item/service of specific id passed in url param */

  async getItem(req, res, next) {
    let itemId = req.params.id;
    try {
      const Items = await ServiceItem.findOne({ _id: itemId });
      if (!Items) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { Items } });
    } catch (err) {
      return next(err);
    }
  },

  /** Update item/service with a specific id passed in req param */

  async updateItem(req, res, next) {
    
    let itemId = req.params.id;
    let { name, status, type, description,unit_price } = req.body;
    let name1 = req.body.name;
    name = name1.trim();
    try {
      let exist = await ServiceItem.findOne({ name: name });
      if (exist!=null){
        if (exist._id != itemId) {
          return next(
            CustomErrorHandler.alreadyExist(
              "This Service-Item with this name already exist in db."
            )
          );
        }
      }
    } catch (err) {
      return next(err);
    }
    let updateit = ServiceItem.findByIdAndUpdate(itemId, {
      name,
      status,
      type,
      description,
      unit_price
    },{new:true});
    updateit.exec(function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "updated Item",
        data: data,
      });
    });
  },
  async getAllSupport(req, res, next) {
    try {

      const sup = await models.Support.find().populate('customer_id').populate('customer_car_id').sort('-createdAt');

      var workbook = new ExcelJS.Workbook();
      var worksheet = workbook.addWorksheet('My Sheet');
      worksheet.columns = [
        { header: 'Customer Name', key: 'customer_name', width: 32 },
        { header: 'Contact', key: 'contact', width: 32 },
        { header: 'Email', key: 'email', width: 32 },
        { header: 'Registration Number', key: 'car_no', width: 32 },
        { header: 'Problem', key: 'problem', width: 32 },
        { header: 'Comment', key: 'comment', width: 32 },
        { header: 'Status', key: 'status', width: 32 },
        { header: 'Created', key: 'created', width: 32 }
      ];

      for (var i = 0; i < sup.length; i++) {
        var created_at = moment(sup[i].createdAt).format("DD-MM-YYYY");
        if (sup[i].customer_id != null && sup[i].customer_car_id != null)
          worksheet.addRow({ customer_name: sup[i].customer_id.name, contact: sup[i].customer_id.contact, email: sup[i].customer_id.email, car_no: sup[i].customer_car_id.registration_number, problem: sup[i].problem, comment: sup[i].comment, status: sup[i].status, created: created_at }).alignment = { vertical: 'top', horizontal: 'left' };
        if (sup[i].customer_id != null && sup[i].customer_car_id == null)
          worksheet.addRow({ customer_name: sup[i].customer_id.name, contact: sup[i].customer_id.contact, email: sup[i].customer_id.email, car_no: null, problem: sup[i].problem, comment: sup[i].comment, status: sup[i].status, created: created_at }).alignment = { vertical: 'top', horizontal: 'left' };
      }
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader("Content-Disposition", "attachment; filename=" + "Report.xlsx");
      workbook.xlsx.write(res)
        .then(function (data) {
          res.end();
          console.log('File write done........');
        });
      // res.json({ status: true, message: "Subs!", data: { sub } });
    }
    catch (err) {
      return next(err);
    }
  },

  /** delete a item/service with specific i */
  async deleteItem(req, res) {
    let itemId = req.params.id;
    ServiceItem.findOneAndRemove({ _id: itemId }, function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "Delete Service-Item",
        data: data,
      });
    });
  },
   
  //dashboard api
  async getAllProductsItems(req, res) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await ServiceItem.find({type:"Product",images:{$ne:null}}).countDocuments();
      var allProducts = await ServiceItem.find({type:"Product",images:{$ne:null}}).sort({createdAt: -1}).skip(skip).limit(limit);
      // let count = await ServiceItem.find({type:"Product",images:{$ne:null}},{'images':1}).countDocuments();
      // var allProducts = await ServiceItem.find({type:"Product",images:{$ne:null}},{'images':1}).sort({createdAt: -1}).skip(skip).limit(limit);
      if (!allProducts) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({success: true, msg: 'all products ', count, data:allProducts});
    } catch (err) {
      return next(err);
    }
  },
  async addNewProduct(req,res) {
    try{
      console.log('Add New Product | Request');
      let object_id = "hgfgdtdgdfj";
      await uploadMultiProduct(req, res);
      let {name, status, type, description, unit_price, mrp, sale, brand, variation, rating, sequence_number, category, images} = req.body;
      // console.log("body ", req.body.description);
      // console.log("files: ", req.files);
      let variationChanged = [];
      if(variation){
        console.log("variation: ", JSON.parse(variation));
        JSON.parse(variation).map((v)=>{
          variationChanged.push(v);
        });
      }
      
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
              fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      let newImageUploaded = [];
      console.log('total files:',files.length);
      // console.log('file:',files);
      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            // console.log("thumbfilename:",thumbfilename);
            // Create savePath url and upload the file
            // let savePath = path.join('./', 'resources/', 'temp', customfilename);
            // var custFilePath='./resources/products/origin/'+ customfilename;
            var thumbFilePath=__basedir+'/resources/products/thumb/'+ thumbfilename;
            // console.log("thumbFilePath:",thumbFilePath);
            // promises.push(file.mv(savePath));
            // Create Thumb image from original image
            var fileTempPath ='../resources/products/origin/'+customfilename;
            // console.log("fileTempPath", fileTempPath);
            // console.log(file.destination); 
            // console.log(__dirname);
            // var fileBuffer = filestream.readFileSync(path.join(__dirname, fileTempPath));
            var fileBuffer = filestream.readFileSync(file.path);
            // console.log(fileBuffer);
            // let originalFileUpload = await sharp(fileTempPath).resize({
            //     fit: sharp.fit.contain,
            //     background:{r: 255, g: 255, b: 255, alpha: 1}})
            //     .toFile(custFilePath);
            // console.log(file.path);
            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    
            // console.log(custFilePath);
  
            // create Image Object to upload into database
            var fileRelativePath = '/resources/products/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/products/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');
          // console.log(newImageUploaded);
          // add product to database with newuploadedImage
          
          const serviceitem = new ServiceItem({
            name: name,
            status,
            type,
            description,
            object_id,
            unit_price,
            images: newImageUploaded,
            mrp,
            brand,
            sale,
            variation: variationChanged,
            rating,
            sequence_number,
            category: JSON.parse(category)
          });
          try {
            const result = await serviceitem.save();
            console.log(result);
            res.json({
              status: true,
              message: "Product Added Successfully",
              data: result,
            });
          } catch (err) {
            console.log(err);
            return res.json({
              status: false,
              message: "Product Add Failed",
              data: err,
            });
          }
      }
      else{
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }
    }catch(err){
      console.log(err);
      res.json({
        status: false,
        message: "error",
        data: err,
      });
    }
  },
  async updateProductItem(req,res) {
    try{
      console.log('Add New Product | Request');
      let productId = req.params.id;
      await uploadMultiProduct(req, res);
      let {name, status, type, description, unit_price, mrp, sale, brand, variation, rating, sequence_number, existing_images, category, images} = req.body;
      // console.log("existingImageArray ", JSON.parse(existing_images));
      let variationChanged = [];
      if(variation){
        console.log("variation: ", JSON.parse(variation));
        JSON.parse(variation).map((v)=>{
          variationChanged.push(v);
        });
      }
      // console.log("files: ", req.files);
      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
          fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      let newImageUploaded = [];
      JSON.parse(existing_images).map((img)=>{
        console.log(img);
        newImageUploaded.push(img);
      })
      // console.log('total files:'+files.length);
      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            // console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            // customfilename =  timestamp + path.extname(file.name);
            customfilename = file.filename;
            let thumbfilename =  'thumb_' + timestamp+ randomNumber +'.webp';
            // console.log("thumbfilename:",thumbfilename);
            // Create savePath url and upload the file
            // let savePath = path.join('./', 'resources', 'temp', customfilename);
            // var custFilePath='./resources/products/origin/'+ customfilename;
            var thumbFilePath=__basedir+'/resources/products/thumb/'+ thumbfilename;
            // console.log("thumbFilePath:",thumbFilePath);
            // promises.push(file.mv(savePath));
            // Create Thumb image from original image
            var fileTempPath = '../resources/products/origin/'+customfilename;
            // var fileBuffer = filestream.readFileSync(path.join(__dirname, fileTempPath));
            var fileBuffer = filestream.readFileSync(file.path);
            // console.log(fileBuffer);
            // let originalFileUpload = await sharp(fileTempPath).resize({
            //     fit: sharp.fit.contain,
            //     background:{r: 255, g: 255, b: 255, alpha: 1}})
            //     .toFile(custFilePath);
  
            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    
            // console.log(custFilePath);
  
            // create Image Object to upload into database
            var fileRelativePath = '/resources/products/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/products/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');

      }

      let updateProduct = ServiceItem.findByIdAndUpdate(productId, {
        name,
        status,
        type,
        description,
        unit_price,
        images: newImageUploaded,
        mrp,
        brand,
        sale,
        variation: variationChanged,
        rating,
        sequence_number,
        category: JSON.parse(category)
      },{new:true});
      updateProduct.exec(function (err, data) {
        if (err) {
          return res.json({
            status: false,
            message: "error",
            data: err
          });
        }else{
          return res.json({
            status: true,
            message: "updated product item",
            data: data,
          });
        }
      });
    }catch(err){
      // console.log(err);
      // return next(err);
      return res.json({
        status: false,
        message: err
      });
    }
  },
  async getProductsItemById(req, res) {
    try {
      let productId = req.params.id;
      let query = {
        $and: [
          {_id: productId},
          {type:"Product",images:{$ne:null}}
        ]
      }
      var productItem = await ServiceItem.find(query);
      if (!productItem) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({success: true, msg: 'products item data', data:productItem});
    } catch (err) {
      return next(err);
    }
  },

//   async optimizeProductsImages(req, res) {
//     console.log("dowmload url");
//     var allProducts = await ServiceItem.find({type:"Product",images:{$ne:null}},{'images':1});
//     for await(const product of allProducts){
//         console.log("in for product");
//         console.log(product);
//         console.log(typeof(product));
//         console.log(product._id);
//         console.log(product.length);
//         console.log(allProducts[0]);
//         var url;
//         console.log("product._id");
//         // const copy = Object.assign({}, product);
//         // console.log(copy);
//         var productId = product._id;
//         var productImage = product.images;
//         if(productImage.length <= 0) {
//             continue;
//         }
//         var updatedProductImageArray = [];
//         for await(const item of productImage) {
//             console.log('in for loop');
//             url = "http://13.59.14.74/carnehlao-server"+item['imgUrl'];
//             console.log(url);
//             var response = await fetch(url);
//             // copnsole.log(response);
//             var buffer = await response.buffer();
//             console.log('buffer');
//             console.log(buffer);
            
            // var timestamp = Math.floor(new Date().getTime() / 1000);
            // console.log("timestamp:"+timestamp);
            // var filename = timestamp+'.png';
//             var originalFilePath='./resources/products/origin/'+filename;
//             var origFileUrl='/resources/products/origin/'+filename;
//             var thumbfilename = 'thumb_'+filename;
//             var thumbFilePath='./resources/products/thumb/'+thumbfilename;
//             var thumbFileUrl='/resources/products/thumb/'+thumbfilename;
//             // filename rename as epoch time
//             // compress and save with sharp original file as webP
//             var saveOrigin = await sharp(buffer)
//             .resize({fit: sharp.fit.contain,width:600,height:400,background:{r: 255, g: 255, b: 255, alpha: 1}}).toFile(originalFilePath);
//             console.log('saveOrigin');
//             console.log(saveOrigin);
//             var saveThumb = await sharp(buffer).resize({fit: sharp.fit.contain,width:260,height:160,
//                 background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);
//             console.log('saveThumb');
//             console.log(saveThumb);
//             // create thumb and save file in the folder as thumb_filename as webp 
//             var imageObject = {'imgUrl':origFileUrl,'thumbUrl':thumbFileUrl};
//             updatedProductImageArray.push(imageObject);
//             // filestream.writeFile(`./resources/products/image.jpg`, buffer, () => 
//             // console.log('finished downloading!'));
//         }
//         console.log('response');
//         var updateProductImages = await ServiceItem.findOneAndUpdate({"_id":productId},{$set:{"images":updatedProductImageArray}});
//     }
//     res.json({success: true, msg: 'Products Updated',data:allProducts.length});
// },
          
  

};


module.exports = serviceItemController;
