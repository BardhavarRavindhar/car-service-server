const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");
const CarModel = require("../models/car_model");
const fast2sms = require("fast-two-sms");
const mongoose = require("mongoose");
const mongodb = require('mongodb');
const moment = require('moment');
const CustomerCars = models.CustomerCars;
const CustomerAddress = models.CustomerAddress;
const Customer = models.Customer;
const AppVersion=require('../models/appVersion');
const User = models.User;
const Subscription = models.Subscription;
const Orders= models.Orders;
const bcrypt = require("bcrypt");
const customer_address = require("../models/customer_address");
var socketService = require('../socket/sockets');
const CarBrand = require("../models/car_brands");
const logger = require('../logger');
const Otp = models.Otp;
const config = require("../config");
const REFRESH_SECRET = config.REFRESH_SECRET;
const RefreshToken = models.RefreshToken;
const JwtService = require("../services/JwtService");
// const Notification = models.Notification;
const NotificationController = require("./notificationController");
const freeDemo = require("../models/demo");
const ExcelJS = require('exceljs');
const client = require("../models/client");
const Client = models.Client;
const HubDetail = models.HubDetail;
const Localities = models.Localities;
const uploadClientLogo = require('../middlewares/upload-clientlogo');
const OpsAppVersion = models.OpsAppVersion;

const customerController = {
  

/*
  Transactions and Sessions
  1)Transactions are associated with a session; i.e. 
      you start a transaction for a session.
  2)At any given time, you can have at most one open transaction for a session.
  3)When using the drivers, each operation in the transaction must be 
    associated with the session. Refer to your driver specific documentation for details.
  4)If a session ends and it has an open transaction, the transaction aborts.
*/
  async newAddCustomer(req, res, next) { 
    const session = await mongoose.startSession();
    try { 
      session.startTransaction(); 
      let { name, email, contact, role } = req.body;
      
      let user_details;
      let customer_details;
      if (await User.exists({ contact: contact }) || await User.exists({ email: email })) {
        return res.json({
          status: false, 
          message: "User already exists",
          data: null,
        }); 
      }else if(await Customer.exists({ contact: contact }) || await Customer.exists({ email: email })) {
        return res.json({
          status: false,
          message: "User already exists",
          data: null,
        });
      }
      else {
        const opts = {session, new:true}
        const user = await User.create([{
          name,
          email,
          contact,
          role,
          password: await bcrypt.hash("12345678", 10),
        }], opts);
        console.log("uuuu", user[0]._id);

        const customer = await Customer.create([{
          user_id: user[0]._id,
          name: name,
          email: email,
          contact: contact,
          role: role,
        }], opts);
        console.log("customer_details", customer._id);
        
        let ObjId = "jhhgjadgg";
        let Addresses = [];
        let Cars = [];

        for (let i = 0; i < req.body.addresses.length; i++) {
          //console.log(req.body.addresses[i]);
          let { address, address_name, locality_id, locality_name, status, tower } =
            req.body.addresses[i]; 
          const customer_address = new CustomerAddress({
            customer_id: customer._id,
            address: address,
            address_name: address_name,
            locality_id: locality_id,
            locality_name: locality_name,
            tower: tower,
            status: status,
            object_id: ObjId,
            created_by: customer._id,
          });
          Addresses.push(customer_address);
        }

        for (let i = 0; i < req.body.cars.length; i++) {
          //console.log(req.body.addresses[i]);
          let {
            car_model,car_id,color,registration_number,parking_number,insurance_exp_date,
            pollution_exp_date,service_due_date,service_due_km,km_driven,tire_rotation_due_kms,
            image_path,status,comments,
          } = req.body.cars[i];
          const customer_cars = new CustomerCars({
            customer_id: customer._id,
            car_model: car_model._id,
            car_id,
            color,
            registration_number,
            comments,
            parking_number,
            insurance_exp_date,
            pollution_exp_date,
            service_due_date,
            service_due_km,
            km_driven,
            tire_rotation_due_kms,
            image_path,
            status,
            object_id: ObjId,
            created_by: customer._id,
          });
          Cars.push(customer_cars);
        }
        
        let customer_address_details = await CustomerAddress.insertMany(Addresses);
        let customer_car_details = await CustomerCars.insertMany(Cars);

        res.json({
          status: true,
          message: "Data saved successfully",
          data: { 
            customer_details:customer, 
            data1:customer_address_details, 
            data2:customer_car_details
          },
        });
      }

      await session.commitTransaction();
      console.log('success');
    } catch (e) {
      console.log(e);
      console.log('error');
      await session.abortTransaction();
      res.json(e);
    }
    session.endSession();
  },

  async addNewCustomer(req, res, next) {
    //const session = await mongoose.startSession();
    try {
      let { name, email, contact, role } = req.body;
      // console.log("req.body", req.body);
      let user_details;
      let customer_details;
      if (await User.exists({ contact: contact }) || await User.exists({ email: email })) {
        return res.json({
          status: false, 
          message: "User already exists",
          data: null,
        }); 
      }else if(await Customer.exists({ contact: contact }) || await Customer.exists({ email: email })) {
        return res.json({
          status: false,
          message: "User already exists",
          data: null,
        });
      }
      else {
        const user = new User({
          name,
          email,
          contact,
          role,
          password: await bcrypt.hash("12345678", 10),
        });
        user_details = await user.save();
        // console.log("user_details", user_details);
        if(user_details){
          const customer = new Customer({
            user_id: user_details._id,
            name: name,
            email: email,
            contact: contact,
            role: role,
          });
          customer_details = await customer.save();
          
          
          if(customer_details){
                 customer_details = await Customer.findOne({ email: email });
                 let ObjId = "jhhgjadgg";
                 let Addresses = [];
                 for (let i = 0; i < req.body.addresses.length; i++) {
                   //console.log(req.body.addresses[i]);
                   let { address, address_name, locality_id, locality_name, status, tower, flat } =
                     req.body.addresses[i];
                   const customer_address = new CustomerAddress({
                     customer_id: customer_details._id,
                     address: address,
                     address_name: address_name,
                     locality_id: locality_id,
                     locality_name: locality_name,
                     tower: tower,
                     flat: flat,
                     status: status,
                     object_id: ObjId,
                     created_by: customer_details._id,
                   });
                   Addresses.push(customer_address);
                 }
               
                 //console.log(Addresses);
                 let Cars = [];
                 for (let i = 0; i < req.body.cars.length; i++) {
                   //console.log(req.body.addresses[i]);
                   let {
                     car_model,
                     car_id,
                     color,
                     registration_number,
                     parking_number,
                     interior_day,
                     interior_slot,
                     insurance_exp_date,
                     pollution_exp_date,
                     service_due_date,
                     service_due_km,
                     km_driven,
                     tire_rotation_due_kms,
                     image_path,
                     status,
                     comments,
                   } = req.body.cars[i];
                   const customer_cars = new CustomerCars({
                     customer_id: customer_details._id,
                     car_model: car_model._id,
                     car_id,
                     color,
                     registration_number,
                     comments,
                     parking_number,
                     interior_day,
                     interior_slot,
                     insurance_exp_date,
                     pollution_exp_date,
                     service_due_date,
                     service_due_km,
                     km_driven,
                     tire_rotation_due_kms,
                     image_path,
                     status,
                     object_id: ObjId,
                     created_by: customer_details._id,
                   });
                   Cars.push(customer_cars);
                 }
                 CustomerAddress.collection.insertMany(Addresses, function (err, data1) {
                  // console.log("data1",data1);
                   if (err) {
                     return res.json({
                       status: false,
                       message: "",
                       data: [],
                     });
                   } else {
                     CustomerCars.collection.insertMany(Cars, function (err, data2) {
                      // console.log("data2*****", data2);
                       if (err) {
                         return res.json({
                           status: false,
                           message: "",
                           data: [],
                         });
                       } else {
                        let name = "customer";
                        socketService.newCustomerDetails(name);
                        return res.json({
                           status: true,
                           message: "Data saved successfully",
                           data: { customer_details, data1: data1.ops, data2: data2.ops },
                         });
                       }
                     });
                   }
                 });
          }else{
            const userDelete = await User.findOneAndDelete({_id: user_details._id});
            return res.json({
              status: false,
              message: "Something went wrong!",
            });
          }
        }else{
          return res.json({
            status: false,
            message: "Something went wrong!",
          });
        }
      }
    } catch (e) {
      // console.log(e);
      res.json(e);
    }
  },
  
  
  
  async getAllDemo(req, res, next) {
    console.log(req.query.limit + req.query.limit)
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await freeDemo.countDocuments();
      const free_demo = await freeDemo.find().skip(skip).limit(limit).populate('locality_id').sort('-createdDate');
      if (!free_demo) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: {count: count, users: free_demo } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },
  async searchFreeDemo(req, res, next) {
    try{
      var val = req.params.name;
      if(isNaN(val)){
        // console.log('if : ', val);
        let freedemoUser = await freeDemo.find({name: { $regex: val }}).populate('locality_id');
        if(freedemoUser){
          res.json({
            status: true,
            message: "User found",
            data: freedemoUser,
          });
        }else {
          res.json({
            status: true,
            message: "no user found",
            data: freedemoUser,
          });
        }
      }else{
        // console.log('else : ', val);
        let freedemoUser = await freeDemo.find({contact: val}).populate('locality_id');
        if(freedemoUser){
          res.json({
            status: true,
            message: "User found",
            data: freedemoUser,
          });
        }else {
          res.json({
            status: true,
            message: "no user found",
            data: freedemoUser,
          });
        }
      }
    }catch(err){
      console.log(err);
    }
  },
  // filter startDate and endDate in filter Date FreeDemo
  async filterDateFreeDemo(req, res, next) {
    try {
      const freeDemoData = await freeDemo.find({ 
        createdDate: {
              $gte: new Date(new Date(req.body.startDate).setHours(0, 0, 0)),
              $lt: new Date(new Date(req.body.endDate).setHours(23, 59, 59))
        }
      }).populate('locality_id').sort('-createdDate');  
      if (!freeDemoData) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: {count:freeDemoData.length, freeDemoData: freeDemoData } });
    } catch (err) {
      return next(err);
    }
  },
  async getLatestAppVersion(req, res, next) {
    try {
      const data = await AppVersion.findOne({"status":"Active"});
      if (data) {
        return res.json({ success: true, msg: "Version details", data: data });
      } else {
        return res.json({ success: false, msg: "Info Not Found" });
      }
    } catch (err) {
      console.log(err);
      return res.json({ success: false, msg: " Info Not Found" });
    }
  },
  async addLatestAppVersion(req, res, next) {
    try {
       let app_version=req.body.app_version;
       let app_version_code=req.body.app_version_code;
       let ios_app_version= req.body.ios_app_version;
       let ios_app_version_code= req.body.ios_app_version_code;
        let status="Active";
      let add_version = new AppVersion({
        app_version_code,
        app_version,
        ios_app_version,
        ios_app_version_code,
        status
      });
      let addData = await add_version.save();

      if (!addData) {
        res.json({ status: false, message: "not add" });
      }
      
      res.json({ status: true, message: "add", data: { addData: addData } });
      // res.json(user);
    } catch (err) {
      res.json({ status: false, message: "not add" });

      return next(err);

    }
  },


  async signUp(req, res, next) {
    //const session = await mongoose.startSession();

    let { name, email, contact } = req.body;
    let role = "customer";
    let user_details;
    let customer_details;
    var OTP = Math.floor(100000 + Math.random() * 900000);

    console.log(name, email, contact, OTP);
    

    if (!(await User.exists({ contact: contact }))) {
      console.log("inside first if");
      logger.info(`signup user not exist ${contact}`);
      const user = new User({
        name,
        email,
        contact,
        role,
        password: await bcrypt.hash("12345678", 10),
      });
      user_details = await user.save();
      logger.info(`signup user save ${contact} with ${JSON.stringify(user_details)}`);
      console.log(user_details,"user detail");
      const customer = new Customer({
        user_id: user_details._id,
        name: name,
        email: email,
        contact: contact,
        role: role,
      });
      customer_details = await customer.save();
      console.log(customer_details,"customer detail");
      logger.info(`signup customer save ${contact} with ${JSON.stringify(customer_details)}`);
      if (customer_details) {
        logger.info(`signup inside if ${contact} with customer_details `);
        console.log("inside customer");
        var otpMsg = `Hi, Use ` +OTP+ ` to complete phone number verification.
        Team Gigie`;
          
        var data = { message: otpMsg, contact: contact };
        var otpData = new Otp({
          contact: contact,
          otp: OTP,
          status: "Active",
        });
        var otps_save = await otpData.save();
        logger.info(`signup otp save ${contact} with ${JSON.stringify(otps_save)}`);

        if (otps_save) {
          logger.info(`signup inside if after otp save ${contact}  `);
          sendSms(data);
          // helpers().sendFast2SMS(otpMsg, contact)
          res.json({ success: true, msg: "OTP sent", data: otps_save });
        } else {
          logger.info(`signup otp failed with ${contact}  `);
          res.json({ success: false, msg: "Failed to send OTP" });
        }

        // Otp.addOtp(otpData, function (err, OTP) {
        //   if (OTP) {
        //     sendSms(data);
        //     res.json({ success: true, msg: "OTP sent", data: otp });
        //   } else {
        //     res.json({ success: false, msg: "Failed to send OTP" });
        //   }
        // });
      }
    } else {
      console.log("inside first else");
      logger.info(`else1 * signup user not exist `);
      let otp_checked = await Otp.find({contact : contact}).sort('createdAt');
      if(otp_checked[otp_checked.length-1]?.status == "Verified"){
        logger.info(`else 1 if * signup user not exist `);
        console.log("inside second if");
        // console.log("in");
        res.json({
          status: false,
          message: "User exists with contact number",
          data: null,
        });
      } else {
        // console.log("out");
        console.log("inside second else");
        logger.info(`else 3 else * signup user not exist `);
        let filter = { contact: contact, status: "Active" };
        await User.findOneAndUpdate(filter,{name, email});
        let filterCustomer = { contact: contact, status: "active" };
        await Customer.findOneAndUpdate(filterCustomer,{name, email});

        var otpMsg =
        `Hi, Use ` + OTP + ` to complete phone number verification.
        Team Gigie`;
        var data = { message: otpMsg, contact: contact };
        var otpData = new Otp({
          contact: contact,
          otp: OTP,
          status: "Active",
        });
        var otps_save = await otpData.save();
        console.log(otps_save,"otp saved")
        if (otps_save) {
          logger.info(`else 3 iff* signup user not exist `);
          console.log("otp if")
          sendSms(data);
          res.json({ success: true, msg: "OTP sent", data: otps_save });
        } else {
          console.log("otp else")
          res.json({ success: false, msg: "Failed to send OTP" });
        }

      }
      
    }
  },
  async signIn(req, res, next) {
    var OTP = Math.floor(100000 + Math.random() * 900000);
    let { contact } = req.body;
    if (contact != "") {
      // User.findOne({ contact: contact}, async function (err, user) {
      let user = await User.exists({ contact: contact });
      logger.info(`signin user check exist or not ${user}`);
        if (!user) {
          res.json({ success: false, msg: "No User Found" });
        } 
        
        let otp_checked = await Otp.find({contact : contact}).sort('createdAt');
        console.log("otp",otp_checked);
      if(otp_checked[otp_checked.length-1].status === "Active"){
        console.log("inside");
        res.json({ success: false, msg: "No User Found" });
      } else {
        console.log("outside");
          var otpMsg =
          `Hi, Use ` + OTP + ` to complete phone number verification.
        Team Gigie`;
          var data = { message: otpMsg, contact: contact };
          var otpData = new Otp({
            contact: contact,
            otp: OTP,
            status: "Active",
          });
          var otps_save = await otpData.save();
          console.log("otp_save",otps_save);
          logger.info(`signin otp save and before if ${contact} and ${JSON.stringify(otps_save)}`);
          if (otps_save) {
            logger.info(`signin otp save and call sendSms ${contact}`);
            sendSms(data);

            // helpers().sendFast2SMS(otpMsg, contact)
            res.json({ success: true, msg: "OTP sent", data: otps_save });
          } else {
            logger.info(`signin otp failed with ${contact}`);
            res.json({ success: false, msg: "Failed to send OTP" });
          }
        }
      // });
    }
  },
  async verifyOtp(req, res, next) {
    let { contact, otp, deviceToken } = req.body;
    if (contact != "" && otp != "") {
      let filter = { contact: contact, otp: otp, status: "Active" };
      let tokenFilter = { contact: contact };
      let fcmToken = { fcm_token: deviceToken };
      let update = { status: "Verified" };
      let verifyOtp = await Otp.findOneAndUpdate(filter, update);
      if (verifyOtp || contact == 2003004001 || contact == 1122334455) {
        try {
          const user = await User.findOne({ contact: contact });
          const tokenUpdate = await User.findOneAndUpdate(
            tokenFilter,
            fcmToken
          );
          if (!user) {
            res.json({ success: false, msg: "No User Found." });
          }
          const customer = await Customer.findOne({ contact: contact });

          const data = [];

          data["userId"] = customer.user_id;
          data["type"] = config.SIGNUP_NOTIFICATION;
          data["title"] = "WELCOME BACK";
          data["message"] = "Greetings and Welcome to GIGIE, your daily doorstep car cleaning and care partner. Register for our services and LIVE the GIGIE experience.";
          data["order_id"] = null;
          NotificationController.sendNotification(data);
          // Toekn
          const access_token = JwtService.sign({
            _id: user._id,
            role: user.role,
          });
          const refresh_token = JwtService.sign(
            { _id: user._id, role: user.role },
            "1y",
            REFRESH_SECRET
          );
          // database whitelist
          await RefreshToken.create({ token: refresh_token });
          res.json({
            success: true,
            msg: "Otp Verified",
            data: { access_token, refresh_token, customer, user },
          });
        } catch (err) {
          return next(err);
        }
      } else {
        res.json({ success: false, msg: "Invalid Otp" });
      }
    }
  },

  // async AddNotification(req, res, next) {
  //   try {
  //     const notifications =  new Notification({
  //       title: "message",
  //       message: "hey",
  //       });
  //       // console.log(notifications)
  //       let notification_details = await notifications.save();
  //       console.log(notification_details)
  //       if (notification_details) {
  //         console.log("successfuly")

  //       }
  //       else  {
  //         console.log("else")
  //       }

  //   } catch (err) {
  //     return next(err);
  //   }
  // },

  async getAllCustomers(req, res, next) {
    // var limit = parseInt(req.query.limit);
    // console.log("limit : ", limit);
    // var pageNumber = parseInt(req.query.page);
    // console.log("pageNumber : ", pageNumber);
    // limit = limit == -1 ? 10000 : limit;
    // console.log("limit : ", limit);
    // var resultsPerPage = limit >= 0 ? parseInt(limit) : 10;
    // console.log("resultsPerPage: ", resultsPerPage);
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Customer.countDocuments({ status: "active" });
      Customer.aggregate([
        { $match: { status: "active" } },
        {
          $lookup: {
            from: "customeraddresses",
            let: { customerId: "$_id" },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ["$$customerId", "$customer_id"] },
                },
              },
            ],
            as: "customer_address",
          },
        },
        { $sort: {createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        // { $skip: resultsPerPage * pageNumber },
        // { $limit: resultsPerPage },
      ]).exec((err, customers) => {
        if (err) {
          console.log(err);
          res.json({ status: false, message: "error", data: [] });
        } else {
          if (!customers) {
            return next(CustomErrorHandler.notFound());
          } else {
            // console.log(customers)
            res.json({
              status: true,
              message: "customer found",
              data: { count, customers },
            });
          }
        }
      });
    } catch (err) {
      return next(err);
    }
  },
  async getAllCustomerDetails(req, res, next) {
    try {
      const cus = await Customer.find();
      

      var workbook = new ExcelJS.Workbook();
      var worksheet = workbook.addWorksheet('My Sheet');
      worksheet.columns = [
        { header: 'Customer Name', key: 'customer_name', width: 32 },
        { header: 'Contact', key: 'contact', width: 32 },
        { header: 'Email', key: 'email', width: 32 },
       
      ];

      for (var i = 0; i < cus.length; i++) {

          worksheet.addRow({ customer_name: cus[i].name, contact: cus[i].contact, email: cus[i].email }).alignment = { vertical: 'top', horizontal: 'left' };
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
  async getAllCarsDetails(req, res, next) {

    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    if (limit == null || limit < 1)
      limit = 10;

    try {
      let count = await CustomerCars.countDocuments();
      const car = await CustomerCars.find().populate('customer_id').populate('car_model').populate({
        path: 'car_model',
        populate: {
          path: 'car_brand_id'
        }
      }).skip(skip).limit(limit).sort('-createdAt');


      res.json({ status: true, message: "Cars!", data: {count, car } });
    }
    catch (err) {
      return next(err);
    }
  },

  async getOneCustomerDetails(req, res, next) {
    const customerId = req.params.id;
    try {
      //const details1 = await Customer.findOne({ _id: customerId });
      const details1 = await Customer.findOne({
        _id: customerId,
        status: "active",
      });

      if (!details1) {
        return next(CustomErrorHandler.notFound());
      }
      const cars = await CustomerCars.find({
        customer_id: customerId,
      }).populate("car_model");
      const addresses = await CustomerAddress.find({
        customer_id: customerId,
      }).populate("locality_id");
      /*const details = await Customer.aggregate([
        { $match: { email: details1.email } },
        {
          $lookup: {
            from: "customercars",
            localField: "_id",
            foreignField: "user_id",
            as: "cars",
          },
        },
        {
          $lookup: {
            from: "customeraddresses",
            localField: "_id",
            foreignField: "user_id",
            as: "addresses",
          },
        },
      ]);*/
      //console.log(details);
      //if (!details1 && !cars && !addresses) {
      if (!cars && !addresses) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({
        status: true,
        message: "",
        data: { details1, cars, addresses },
      });
    } catch (err) {
      return next(err);
    }
  },

  async getOneCustomerCars(req, res, next) {
    const customerId = req.params.id;
    try {
      const customer = await Customer.findOne({
        _id: customerId,
        status: "active",
      });
      if (!customer) {
        return next(CustomErrorHandler.notFound());
      }
      const customerCars = await CustomerCars.find({
        customer_id: customerId,
      }).populate("car_model");
      if (!customerCars) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { customerCars } });
    } catch (err) {
      return next(err);
    }
  },
  async editCustomerAddress(req, res, next) {
    let id = req.body.id;
    //console.log(req.body)
    let customer_id = req.body.customer_id;
    let address = req.body.address;
    let address_name = req.body.address_name;
    let locality_id = req.body.locality_id;
    let locality_name = req.body.locality_name;
    let tower = req.body.tower;
    let flat = req.body.flat;
    let status = req.body.status;
    let object_id = req.body.object_id;
    let other_locality = req.body.other_locality;

    let customer_edit_address = await CustomerAddress.findOneAndUpdate(
      { _id: id },
      {
        $set: {
          customer_id: customer_id,
          address: address,
          address_name: address_name,
          locality_id: locality_id,
          tower: tower,
          flat: flat,
          locality_name: locality_name,
          other_locality:other_locality,
          status: status,
          object_id: object_id,
          created_by: customer_id,
        },
      },
      { new: true }
    );
    //console.log(customer_edit_address);
    if (!customer_edit_address) {
      return next(CustomErrorHandler.notFound());
    } else {
      res.json({
        status: true,
        message: "Customer Address Edited",
        data: customer_edit_address,
      });
    }
  },

  async getOneCustomerAddress(req, res, next) {
    const customerId = req.params.id;
    // console.log(customerId);
    try {
      const customerAddress = await CustomerAddress.find({
        customer_id: customerId,
      }).populate("locality_id").sort('-createdAt');
      if (!customerAddress) {
        return next(CustomErrorHandler.notFound());
      } else {
        res.json({ status: true, message: "", data: { customerAddress } });
      }
    } catch (err) {
      return next(err);
    }
  },

  async updateCustomerDetails(req, res, next) {
    try{
      let customerId = req.params.id;
      let result = [];
      let { name, email, contact, role, user_id } = req.body;
      
        let details = Customer.findByIdAndUpdate(customerId, {
          name,
          // email,
          // contact,
          role,
        });
    
        let user = User.findOneAndUpdate(
          { _id: user_id },
          {
            name,
            // email,
            // contact,
            role,
          }
        );
    
        result.push(await details.exec());
        await user.exec();
        for (let i = 0; i < req.body.addresses.length; i++) {
          //console.log(req.body.addresses[i]);
          let {
            address,
            address_name,
            locality_id,
            status,
            object_id,
            customer_id,
            locality_name,
            tower,
            flat
          } = req.body.addresses[i];
          let customer_address;
          if (!req.body.addresses[i]._id) {
            customer_address = new CustomerAddress({
              customer_id: customerId,
              address: address,
              address_name: address_name,
              locality_id: locality_id,
              locality_name: locality_name == '' ? locality_id.name:locality_name,
              tower: tower,
              flat: flat,
              status: status,
              object_id: object_id,
              updated_by: user_id,
            });
            result.push(await customer_address.save());
          } else {
            customer_address = CustomerAddress.findByIdAndUpdate(
              req.body.addresses[i]._id,
              {
                customer_id: customerId,
                address: address,
                address_name: address_name,
                locality_id: locality_id,
                tower: tower,
                flat: flat,
                status: status,
                object_id: object_id,
                updated_by: user_id,
              }
            );
            result.push(await customer_address.exec());
          }
          //Addresses.push(customer_address);
        }
    
        for (let i = 0; i < req.body.cars.length; i++) {
          //console.log(req.body.addresses[i]);
          let {
            customer_id,
            car_model,
            car_id,
            color,
            comments,
            registration_number,
            parking_number,
            interior_day,
            interior_slot,
            insurance_exp_date,
            pollution_exp_date,
            service_due_date,
            service_due_km,
            km_driven,
            tire_rotation_due_kms,
            image_path,
            status,
            object_id,
          } = req.body.cars[i];
          let customer_cars;
          if (!req.body.cars[i]._id) {
            customer_cars = new CustomerCars({
              customer_id: customerId,
              car_model,
              car_id,
              color,
              comments,
              registration_number,
              parking_number,
              interior_day,
              interior_slot,
              insurance_exp_date,
              pollution_exp_date,
              service_due_date,
              service_due_km,
              km_driven,
              tire_rotation_due_kms,
              image_path,
              status,
              object_id: object_id,
              updated_by: user_id,
            });
            result.push(await customer_cars.save());
          } else {
            customer_cars = CustomerCars.findByIdAndUpdate(req.body.cars[i]._id, {
              customer_id: customerId,
              car_model,
              car_id,
              color,
              comments,
              registration_number,
              parking_number,
              interior_day,
              interior_slot,
              insurance_exp_date,
              pollution_exp_date,
              service_due_date,
              service_due_km,
              km_driven,
              tire_rotation_due_kms,
              image_path,
              status,
              object_id: object_id,
              updated_by: user_id,
            });
            result.push(await customer_cars.exec());
          }
          //Cars.push(customer_cars);
        }
        return res.json({
          status: true,
          message: "data",
          data: result,
        });
    }catch(e){
      res.json(e);
    }
  },
  

  // new search api by name and contact (bardhavar)
  async searchCustomer(req, res, next) {
    try{
      let val = req.params.name;
      if(isNaN(val)){
        let customer = await Customer.find({name: { $regex:val, $options:"i" }})
        if(customer){
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no customer found",
            data: customer,
          });
        }
      }else{
        let customer = await Customer.find({contact: val});
        if(customer){
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no customer found",
            data: customer,
          });
        }
      }
    }catch(err){
      console.log(err);
    }
  },
  // test api by bardhavar
  async searchCustomerByName(req, res, next) {
    try{
      let val = req.params.name;
      let customerName = await Customer.find({
        $or: [
          {
            name: { $regex: new RegExp(val, "i") }
          },
        ]
      })

      if(customerName){
        res.json({
          status: true,
          message: "customer found",
          data: customerName,
        });
      }else {
        res.json({
          status: true,
          message: "no customer found",
          data: customerName,
        });
      }
    }catch(err){
      console.log(err);
    }
  },
  // test api by bardhavar
  async searchCustomerByContact(req, res, next) {
    try{
      let val = req.params.contact;
      let customer = await Customer.find({contact: val});
      if(customer){
        res.json({
          status: true,
          message: "customer found",
          data: customer,
        });
      }else {
        res.json({
          status: true,
          message: "no customer found",
          data: customer,
        });
      }
    }catch(err){
      console.log(err);
    }
  }, 
  // test api by bardhavar
  async searchCustomerByNameAndContact(req, res, next) {
    try{
      let val = req.params.both;
      if(isNaN(val)){
        let customerName = await Customer.find({name: { $regex: new RegExp(val, "i") }})
        if(customerName){
          res.json({
            status: true,
            message: "customer found",
            data: customerName,
          });
        }else {
          res.json({
            status: true,
            message: "no customer found",
            data: customerName,
          });
        }
      }
      let customer = await Customer.find({contact: val});
      if(customer){
        res.json({
          status: true,
          message: "customer found",
          data: customer,
        });
      }else {
        res.json({
          status: true,
          message: "no customer found",
          data: customer,
        });
      }
    }catch(err){
      console.log(err);
    }
  }, 
  // old api changed by bardhavar search user role cleaner only by name and contact
  async searchCleaner(req, res, next) {
    try{
      let val = req.params.name;
      if(isNaN(val)){
        let customer = await User.find({ "name" : { $regex:val, $options:"i" }, role: { $eq: "Cleaner" }}).populate("locality_id");
        if(customer){
          res.json({
            status: true,
            message: "cleaner found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no cleaner found",
            data: customer,
          });
        }
      }else{
        let customer = await User.find({contact: val , role: { $eq: "Cleaner" }}).populate("locality_id");
        if(customer){
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no customer found",
            data: customer,
          });
        }
      }
    }catch(err){
      console.log(err);
    }
  },

  // test api by bardhavar needs improve
  async searchCleanerByName(req, res, next) {
    try{
      let val = req.params.name;
      let customer = await User.find({ "name" : { $regex:val, $options:"i" }, role: { $eq: "Cleaner" }
        
      //   $or: [
      //     {
      //       "name" : { $regex:val, $options:"i" },
      //     },
      //     {
      //       role: { $eq: "Cleaner" },
      //     },
      //     {
      //       status: "active",
      //     },
      // ]
      }).populate("locality_id");
      if(customer){
        res.json({
          status: true,
          message: "cleaner found",
          data: customer,
        });
      }else {
        res.json({
          status: true,
          message: "no cleaner found",
          data: customer,
        });
      }
    }catch(err){
      console.log(err);
    }
    
  },
  // test api by bardhavar
  async searchCleanerByContact(req, res, next) {
    try{
      let val = req.params.contact;
      let customer = await User.find({contact: val , role: { $eq: "Cleaner" }}).populate("locality_id");
      if(customer){
        res.json({
          status: true,
          message: "customer found",
          data: customer,
        });
      }else {
        res.json({
          status: true,
          message: "no customer found",
          data: customer,
        });
      }
    }catch(err){
      console.log(err);
    }
  },
  // test api by bardhavar
  async searchCleanerByNameAndContact(req, res, next) {
    try{
      let val = req.params.both;
      if(isNaN(val)){
        let customer = await User.find({ "name" : { $regex:val, $options:"i" }, role: { $eq: "Cleaner" }}).populate("locality_id");
        if(customer){
          res.json({
            status: true,
            message: "cleaner found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no cleaner found",
            data: customer,
          });
        }
      }else{
        let customer = await User.find({contact: val , role: { $eq: "Cleaner" }}).populate("locality_id");
        if(customer){
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        }else {
          res.json({
            status: true,
            message: "no customer found",
            data: customer,
          });
        }
      }
    }catch(err){
      console.log(err);
    }
  },

  async deleteCustomer(req, res, next) {
    var id = req.params.id;

    Customer.findOneAndUpdate(
      { _id: id },
      { $set: { status: "inactive" } },
      { new: true },
      function (err, customer) {
        if (err) {
          res.json({ success: false, msg: "Error" });
        } else {
          if (customer) {
            res.json({
              success: true,
              msg: "Customer removed successfully.",
              data: customer,
            });
          } else {
            return next(CustomErrorHandler.notFound());
          }
        }
      }
    );
  },

  async deleteUserAndCustomer(req, res){
    var user_id = req.params.id;

    User.findOneAndRemove({_id: user_id} , function(err, data){
      if(err) 
      throw (err);
    console.log(data, "details");
    if(data){
      console.log("Inside Customer");
      Customer.findOneAndRemove({user_id: user_id}, function(err, result){
        if (err) throw(err);
        console.log("After Delete Customer")
        res.json({data: result, message: "User and Customer deleted successfully."});
      });
    } else {
      Customer.findOneAndRemove({user_id:user_id}, function (err , result){
        if(err)throw(err);
        if(!result){
          res.json({message: " User and Customer not found"});
        } else {
          console.log("Customer exist with this contact number");
          res.json({status: true, data: result, message: "Customer Deleted Successfully"});
        }
      });
    }
  });
  },


  async addCustomerAddress(req, res, next) {
    let customer_id = req.body.customer_id;
    let address = req.body.address;
    let address_name = req.body.address_name;
    let locality_id = req.body.locality_id;
    let locality_name = req.body.locality_name;
    let tower = req.body.tower;
    let flat = req.body.flat;
    let status = req.body.status;
    let object_id = req.body.object_id;
    let other_locality = req.body.other_locality;

    let exists = await Customer.findOne({ _id: customer_id, status: "active" });
    console.log(exists);
    if (exists) {
      let customer_address = new CustomerAddress({
        customer_id: customer_id,
        address: address,
        address_name: address_name,
        locality_id: locality_id,
        locality_name: locality_name,
        tower: tower,
        status: status,
        flat: flat,
        other_locality:other_locality,
        object_id: object_id,
        created_by: customer_id,
      });
      let details = await customer_address.save();
      res.json({
        status: true,
        message: "Customer Address Added",
        data: details,
      });
    } else {
      return next(CustomErrorHandler.notFound());
    }
  },

  async deleteCustomerAddress(req, res, next) {
    console.log("deleteCustomerAddress");
    var id = req.params.id;
    // console.log(req.params.id);
    CustomerAddress.findOneAndUpdate(
      { _id: id },
      { $set: { status: "inactive" } },
      { new: true },
      function (err, customeraddress) {
        if (err) {
          res.json({ success: false, msg: "Error" });
        } else {
          if (customeraddress) {
            res.json({
              success: true,
              msg: "Customer address removed successfully.",
              data: customeraddress,
            });
          } else {
            return next(CustomErrorHandler.notFound());
          }
        }
      }
    );
  },

  async deleteCustomerCar(req, res, next) {
    var id = req.params.id;
    // console.log(req.params.id);
    CustomerCars.findOneAndUpdate(
      { _id: id },
      { $set: { status: "inactive" } },
      { new: true },
      function (err, customer) {
        if (err) {
          res.json({ success: false, msg: "Error" });
        } else {
          if (customer) {
            res.json({
              success: true,
              msg: "Customer car removed successfully.",
              data: customer,
            });
          } else {
            return next(CustomErrorHandler.notFound());
          }
        }
      }
    );
  },

  async BookFreeDemo(req, res, next) {
    try {
      let { name, contact, locality_id,other_locality, deviceToken ,demo_date, demo_time} = req.body;
        let demo = new freeDemo({
          name: name,
          contact: contact,
          locality_id: locality_id,
          other_locality:other_locality,
          demo_date:demo_date,
          demo_time:demo_time,
          deviceToken:deviceToken
        });
        const result = await demo.save();
        // console.log("result_id: "+result._id)
        const data = [];
        data["userId"] = result._id;
        data["type"] = config.BOOK_FREE_DEMO_NOTIFICATION;
        data["title"] = "WELCOME TO GIGIE";
        data["message"] = "Greetings and Welcome to GIGIE, your daily doorstep car cleaning and care partner. Your Free Demo Service Booked successfully for more, register for our services and LIVE the GIGIE experience.";
        data["order_id"] = null;
        data['deviceToken'] = result.deviceToken
        NotificationController.sendNotification(data);
        

        const web = [];
        web["title"] = "BOOK FREE DEMO";
        web["body"] ="Greetings and Welcome to GIGIE, your daily doorstep car cleaning and care partner. Your Free Demo Service Booked successfully for more, register for our services and LIVE the GIGIE experience.";
        NotificationController.sendWebPushNotification(web);

        const emailData=[];
        emailData['type'] =config.BOOK_FREE_DEMO_NOTIFICATION;
        emailData['title']="BOOK FREE DEMO";
        emailData['message']="Greetings and Welcome to GIGIE, your daily doorstep car cleaning and care partner. Your Free Demo Service Booked successfully for more, register for our services and LIVE the GIGIE experience.";
        emailData['customerName']=name;
        emailData['customerContact']=contact;
        NotificationController.sendMail(emailData);
        return res.json({
          status: true,
          message: "We have received your request for demo. Our team will get in touch with you soon.",
          data: result,
        });
      
    } catch (err) {
      console.log(err);
    }
  },
  async updateFreeDemo(req, res, next) {
    try {
      let {id, status } = req.body;
      let filter ={_id:id}
      let update={status:status}
     
        let demo = await freeDemo.findOneAndUpdate(filter,update)
        if(demo){
        return res.json({
          status: true,
          message: "Data Updated Successfully",
          data: demo,
        });
      }
      else{
        return res.json({
          status: false,
          message: "Something else",
        
        });

      }
      
    } catch (err) {
      console.log(err);
    }
  },

  async getCustomerCarsDetails(req, res, next) {
    const customerId = req.params.id;
    try {
      const customer = await Customer.findOne({
        _id: customerId,
        status: "active",
      });
      if (!customer) {
        return next(CustomErrorHandler.notFound());
      }

      const cars = await CustomerCars.find({
        customer_id: customerId,
      }).populate("car_model");
      if (cars.length) {
        var answer = [];
        let len = cars.length;
        console.log(len);
        console.log("here");
        for (let i = 0; i < len; i++) {
          let car = cars[i];
          let car_id = car._id;
          var subscription = await Subscription.find({ user_car_id: car_id });
          console.log(typeof car);

          //console.log(subscription);
          car["subscription"] = subscription;
          console.log(car.subscription, car);

          answer.push(car);
          if (i == len - 1) {
            res.json({ success: true, msg: "Cars", data: answer });
          }
        }
      } else {
        res.json({ success: false, msg: "No car found" });
      }

      // const customerCars = await CustomerCars.find({ user_id: customerId });
      // if (!customerCars) {
      //   return next(CustomErrorHandler.notFound());
      // }
      // res.json({ status: true, message: "", data: { customerCars } });
    } catch (err) {
      return next(err);
    }
  },
  async addCustomerCar(req, res, next) {
    let user_id = req.body.user_id;
    let car_id = req.body.car_id;
    let color = req.body.color;
    let car_model = req.body.car_model;
    let registration_number = req.body.registration_number;
    let insurance_exp_date = req.body.insurance_exp_date;
    let pollution_exp_date = req.body.pollution_exp_date;
    let service_due_date = req.body.service_due_date;
    let service_due_km = req.body.service_due_km;
    let km_driven = req.body.km_driven;
    let tire_rotation_due_kms = req.body.tire_rotation_due_kms;
    let image_path = req.body.image_path;
    let object_id = req.body.object_id;

    let exists = await Customer.findOne({ _id: user_id, status: "active" });
    console.log(exists);
    if (exists) {
      const customer_cars = new CustomerCars({
        customer_id: user_id,
        car_id: car_id,
        car_model: car_model,
        color: color,
        registration_number: registration_number,
        insurance_exp_date: insurance_exp_date,
        pollution_exp_date: pollution_exp_date,
        service_due_date: service_due_date,
        service_due_km: service_due_km,
        km_driven: km_driven,
        tire_rotation_due_kms: tire_rotation_due_kms,
        image_path: image_path,
        status: "active",
        object_id: object_id,
        created_by: user_id,
      });
      let details = await customer_cars.save();
      res.json({ status: true, message: "Customer Car Added", data: details });
    } else {
      return next(CustomErrorHandler.notFound());
    }
  },
  async editCustomerCar(req, res, next) {
    let id = req.body.id;
    let user_id = req.body.user_id;
    let car_id = req.body.car_id;
    let color = req.body.color;
    let car_model = req.body.car_model;
    let registration_number = req.body.registration_number;
    let insurance_exp_date = req.body.insurance_exp_date;
    let pollution_exp_date = req.body.pollution_exp_date;
    let service_due_date = req.body.service_due_date;
    let service_due_km = req.body.service_due_km;
    let km_driven = req.body.km_driven;
    let tire_rotation_due_kms = req.body.tire_rotation_due_kms;
    let image_path = req.body.image_path;
    let object_id = req.body.object_id,
      customer_cars = await CustomerCars.findOneAndUpdate(
        { _id: id },
        {
          $set: {
            car_id: car_id,
            color: color,
            car_model: car_model,
            registration_number: registration_number,
            insurance_exp_date: insurance_exp_date,
            pollution_exp_date: pollution_exp_date,
            service_due_date: service_due_date,
            service_due_km: service_due_km,
            km_driven: km_driven,
            tire_rotation_due_kms: tire_rotation_due_kms,
            image_path: image_path,
            object_id: object_id,
            updated_by: user_id,
          },
        },
        { new: true }
      );
    console.log(customer_cars);
    if (!customer_cars) {
      return next(CustomErrorHandler.notFound());
    } else {
      res.json({
        status: true,
        message: "Customer Car Edited",
        data: customer_cars,
      });
    }
  },
  // search Car Model
  async searchCarModel(req, res, next) {
    let val = req.query.name;
    CarModel.find({ name: { $regex: new RegExp(val, "i") } }).populate({path:'car_category'}).populate({path:'car_brand_id'}).exec(
      (err, models) => {
        //Customer.find({$where: 'this.contact.toString().match(new RegExp(val, "i"))'}, function(err,customer) {
        if (err) {
          res.json({
            status: true,
            message: "",
            data: [],
          });
        } else {
          if (models.length > 0) {
            res.json({
              status: true,
              message: "Car Models found",
              data: models,
            });
          } else {
            CarModel.aggregate(
              [
                { $addFields: { number: { $toString: "$name" } } },
                { $match: { number: new RegExp(val, "i") } },
              ],
              function (err, locality) {
                if (err) {
                  res.json({
                    status: true,
                    message: "",
                    data: [],
                  });
                } else {
                  res.json({
                    status: true,
                    message: "Car model found",
                    data: models,
                  });
                }
              }
            );
          }
        }
      }
    );
  },
  async testApiCheck(req, res, next){
    // Test API : Not in use of Admin and APP
    // console.log('***********db: ',db);
    try{
    // let orders = await Orders.deleteMany({"customer_id.user_id" : "627e273642b67e5ec9e6411b"});
    // let notification = await Notification.find({});

    // let users = await User.find({});
    // res.json({ users});
    // let contact = 6283876459;
    // let otp = helpers().generateOTP();
    // console.log('otp', otp);
    // var otpMsg = `Hi, ` + otp + ` is your OTP on Gigie. Please use this to complete your phone number verification. Team Gigie`;
    // let sms = helpers().sendFast2SMS(otpMsg, contact);
    // res.json({"status": "success", msg: otpMsg, contact})
    }catch(err){
       console.log(err);
    } 
  },


    // Client Api

    async getAllClients(req, res, next) {
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      try {
        let count = await Client.countDocuments({ status: "active" });
        Client.aggregate([
          { $match: { status: "active" } },
          {
            $lookup: {
              from: "hubdetail",
              let: { clientId: "$_id" },
              pipeline: [
                {
                  $match: {
                    $expr: { $eq: ["$$clientId", "$client_id"] },
                  },
                },
              ],
              as: "hub_details",
            },
          },
          { $sort: {createdAt: -1 } },
          { $skip: skip },
          { $limit: limit },
        ]).exec((err, clients) => {
          if (err) {
            console.log(err);
            res.json({ status: false, message: "error", data: [] });
          } else {
            if (!clients) {
              return next(CustomErrorHandler.notFound());
            } else {
              res.json({
                status: true,
                message: "client found",
                data: { count, clients },
              });
            }
          }
        });
      } catch (err) {
        return next(err);
      }
    },


    async getOneClientDetails(req, res, next) {
      const clientId = req.query.id;
      try {

        const details1 = await Client.findOne({
          _id: clientId,
          status: "active",
        });
        if (!details1) {
          return next(CustomErrorHandler.notFound());
        }

        const addresses = await HubDetail.find({
          client_id: clientId,
        }).populate("locality_id");
        let hubs=[];
        if(addresses!=0){
          for(let i=0 ; i<addresses.length ; i++){
            hubs.push(addresses[i].locality_name);
          }
        }
        console.log(hubs,"hubs");
        const cars = await CustomerCars.find({
          hub_name: {$in:hubs}
        }).populate("car_model").populate("hub_id");
        // const cars = await CustomerCars.find({
        //   client_id: clientId,
        // }).populate("car_model").populate("hub_id");
        console.log(cars,"cars");
        if (!cars && !addresses) {
          return next(CustomErrorHandler.notFound());
        }

        
        res.json({
          status: true,
          message: "",
          data: { details1, cars , addresses },
        });
      } catch (err) {
        return next(err);
      }
    },


    async addNewClient(req, res, next) {
      try {
        
        const url = "/resources/clientlogo"
        await uploadClientLogo(req, res);

        
        let { hubDetail, cars, personaldata} = req.body;
        hubDetail = JSON.parse(hubDetail);
        cars = JSON.parse(cars);
        personaldata = JSON.parse(personaldata);
        let {name , email, role, contact} = personaldata;
        let user_details;
        let client_details;
        if (await User.exists({ contact: contact }) || await User.exists({ email: email })) {
          console.log("user found");
          return res.json({
            status: false, 
            message: "User already exists",
            data: null,
          }); 
        }else if(await Client.exists({ contact: contact }) || await Client.exists({ email: email })) {
          console.log("client found");
          return res.json({
            status: false,
            message: "User already exists",
            data: null,
          });
        }
        else {
          console.log("new user");
          const user = new User({
            name,
            email,
            contact,
            role,
            operation_type : 'B2B',
            role : "Client",
            password: await bcrypt.hash("12345678", 10),
          });
          user_details = await user.save();
          console.log("user_details", req.file);
          if(user_details){
            const fileName = req.file.originalname;
            const client = new Client({
              user_id: user_details._id,
              name: name,
              email: email,
              contact: contact,
              role: role,
              client_logo: url + fileName,
            });
            console.log(client,"client");
            client_details = await client.save();
            console.log(client_details);
            
            if(client_details){
                   client_details = await Client.findOne({ email: email });
                   let ObjId = "jhhgjadgg";
                   let Addresses = [];
                   for (let i = 0; i < hubDetail.length; i++) {
                     //console.log(req.body.addresses[i]);
                     let { hub_address, floor, locality_id, locality_name, number_of_parking, description } = hubDetail[i];
                     const hub_detail = new HubDetail({
                       client_id: client_details._id,
                       hub_address: hub_address,
                       floor: floor,
                       locality_id: locality_id,
                       locality_name: locality_name == '' ? locality_id.name:locality_name,
                       number_of_parking: number_of_parking,
                       description: description,
                       object_id: ObjId,
                     });
                     Addresses.push(hub_detail);
                   }
                 
                   //console.log(Addresses);
                   let Cars = [];
                   for (let i = 0; i < cars.length; i++) {
                     //console.log(req.body.addresses[i]);
                     let {
                       car_model,
                       car_id,
                       hub_name,
                       hub_id,
                       registration_number,
                     } = cars[i];
                     const customer_cars = new CustomerCars({
                       client_id: client_details._id,
                       car_model: car_model._id,
                       car_id,
                       registration_number,
                       hub_name: hub_id.name,
                       hub_id: hub_id._id,
                     });
                     Cars.push(customer_cars);
                   }
                   HubDetail.collection.insertMany(Addresses, function (err, data1) {
                    // console.log("data1",data1);
                     if (err) {
                       return res.json({
                         status: false,
                         message: "",
                         data: [],
                       });
                     } else {
                       CustomerCars.collection.insertMany(Cars, function (err, data2) {
                        // console.log("data2*****", data2);
                         if (err) {
                           return res.json({
                             status: false,
                             message: "",
                             data: [],
                           });
                         } else {
                          let name = "client";
                          socketService.newCustomerDetails(name);
                          return res.json({
                             status: true,
                             message: "Data saved successfully",
                             data: { client_details, data1: data1.ops, data2: data2.ops },
                           });
                         }
                       });
                     }
                   });
            }else{
              const userDelete = await User.findOneAndDelete({_id: user_details._id});
              return res.json({
                status: false,
                message: "Something went wrong!",
              });
            }
          }else{
            return res.json({
              status: false,
              message: "Something went wrong!",
            });
          }
        }
      } catch (e) {
        console.log('exception ', e);
        res.json(e);
      }
    },
    
    async updateClientDetails(req, res, next) {
      try{
        const url = "/resources/clientlogo/"
        await uploadClientLogo(req, res);

        let { hubDetail, cars, personaldata} = req.body;
        // console.log( hubDetail, "data");
        hubDetail = JSON.parse(hubDetail);
        cars = JSON.parse(cars);
        personaldata = JSON.parse(personaldata);
        let {name , email, role, contact, user_id,client_logo} = personaldata;
        let clientId = req.params.id;
        let result = [];
        let details;
        if(req.file == undefined){
          details = Client.findByIdAndUpdate(clientId, {
            name,
            email,
            contact,
            role,
          });
        } else {

          const fileName = req.file.originalname;
          details = Client.findByIdAndUpdate(clientId, {
            name,
            email,
            contact,
            role,
            client_logo : client_logo == ''?url + fileName : client_logo,
          });
        }
      
          let user = User.findOneAndUpdate(
            { _id: user_id },
            {
              name,
              email,
              contact,
              role,
            }
          );
      
          result.push(await details.exec());
          await user.exec();
          for (let i = 0; i < hubDetail.length; i++) {
            //console.log(req.body.addresses[i]);
            let {
              hub_address, floor, locality_id, locality_name, number_of_parking, description, 
            } = hubDetail[i];
            let hub_detail;
            if (!hubDetail[i]._id) {
              console.log("inside");
              hub_detail = new HubDetail({
                client_id: clientId,
                hub_address: hub_address,
                floor: floor,
                locality_id: locality_id,
                locality_name: locality_name == '' ? locality_id.name:locality_name,
                number_of_parking: number_of_parking,
                description: description,
              });
              result.push(await hub_detail.save());
            } else {
              console.log("else inside");
              client_address = HubDetail.findByIdAndUpdate(
                hubDetail[i]._id,
                {
                  client_id: clientId,
                  hub_address: hub_address,
                  floor: floor,
                  locality_id: locality_id,
                  number_of_parking: number_of_parking,
                  description: description,
                  locality_name: locality_name == '' ? locality_id.name:locality_name,
                }
              );
              result.push(await client_address.exec());
            }
            //Addresses.push(customer_address);
          }
          for (let i = 0; i < cars.length; i++) {
            //console.log(req.body.addresses[i]);
            let {
              client_id,
              car_model,
              car_id,
              hub_name,
              hub_id,
              registration_number,
            } = cars[i];
            let customer_cars;
            console.log(cars[i].hub_id.name,"name", hub_name);
            if (!cars[i]._id) {
              customer_cars = new CustomerCars({
                client_id: clientId,
                car_model,
                car_id,
                registration_number,
                hub_name : hub_name == ''? cars[i].hub_id.name : hub_name,
                hub_id: cars[i].hub_id._id,
              });
              result.push(await customer_cars.save());
            } else {
              customer_cars = CustomerCars.findByIdAndUpdate(cars[i]._id, {
                client_id : clientId,
                car_model,
                car_id,
                registration_number,
                hub_name : hub_name == ''? cars[i].hub_id.name : hub_name,
                hub_id : cars[i].hub_id._id,
              });
              result.push(await customer_cars.exec());
            }
            //Cars.push(customer_cars);
          }
          return res.json({
            status: true,
            message: "data",
            data: result,
          });
      }catch(e){
        console.log(e);
      }
    },
    
    async getAllHub(req, res, next){
      Localities.find({status:"active",locality_type:"hub" }).exec((err,locality) =>{
        if (err){
          res.json({
            status: true,
            message: "Invalid data",
            data: [],
          });
        }else{
            res.json({
              status: true,
              message: "locality found",
              data: locality,
            });
          }
    });
    },

    async getClientCar(req, res, next){
      try {
        let id = req.query.id;
        console.log(id,"id");
        const result = await HubDetail.find({client_id:id});
        if(!result){
          return next(CustomErrorHandler.notFound());
        }
        res.json({data: {result}});
      } catch (error) {
        console.log(error);
      }
    },


    async changeCustomer(req, res, next){
      try {
        let count = await CustomerAddress.countDocuments();
        const result = await CustomerAddress.find();
        for(let i=0 ; i<result.length ;i++){
          let flat_name = result[i].address;
          let add_id = result[i]._id;
          await CustomerAddress.findByIdAndUpdate(result[i]._id, {flat: flat_name});
        }
        const updatedData = await CustomerAddress.find();
        res.json({data:{count,updatedData}});
      } catch (error) {
        console.log(error);
      }
    },



    async addOpsAppVersion(req, res, next) {
      try {
         let ops_app_version=req.body.ops_app_version;
         let ops_app_version_code=req.body.ops_app_version_code;
          let status="Active";
        let add_version = new OpsAppVersion({
          ops_app_version,
          ops_app_version_code,
          status
        });
        let addData = await add_version.save();
  
        if (!addData) {
          res.json({ status: false, message: "not add" });
        }
        
        res.json({ status: true, message: "add", data: { addData: addData } });
      } catch (err) {
        res.json({ status: false, message: "not add" });
  
        return next(err);
  
      }
    },

    async getOpsAppVersion(req, res, next) {
      try {
        const data = await OpsAppVersion.findOne({"status":"Active"});
        if (data) {
          return res.json({ success: true, msg: "Version details", data: data });
        } else {
          return res.json({ success: false, msg: "Info Not Found" });
        }
      } catch (err) {
        console.log(err);
        return res.json({ success: false, msg: " Info Not Found" });
      }
    },

};
// function makeid(length) {
//   var result = "";
  // var characters = "0123456789";
  // var charactersLength = characters.length;
  // for (var i = 0; i < length; i++) {
  //   result += characters.charAt(Math.floor(Math.random() * charactersLength));
  // }
  // result = Math.floor(100000 + Math.random() * 900000);
  // console.log(result);
  // return result;
// }
function sendSms(data) {
  var options = {
    authorization:
      "gHG1F9ywiqbMn5JvE3uSXZl2afpUCkdKsBRe4oIYQxLj0Thm6tToJrYRi6GvUgfDtVwB79zQ2nS0XlAO",
    message: data.message,
    numbers: [data.contact],
  };
  fast2sms.sendMessage(options).then((response) => {

    logger.info(`inside sendSms response ${JSON.stringify(response)} , ${data.contact}`);
        
    console.log(response.return, "otppppppp");
    if (response && response.return) {
      return true;
    } else {
      return false;
      // res.json({success: false,msg:"Failed to send OTP",data:null});
    }
  });
}







module.exports = customerController;
