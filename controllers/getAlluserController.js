const models = require("../models");
const bcrypt = require("bcrypt");
const config = require("../config");
const mongoose = require('mongoose');

const User = models.User;
const Customer = models.Customer;
const Localities = models.Localities;
const CustomerAddress = models.CustomerAddress;

const CarBrand = require("../models/car_brands");
const fs = require("fs");
const Products = require("../models/packages");
const Orders = models.Orders;
const Support = models.Support;
const CustomErrorHandler = require("../services/CustomErrorHandler");
const Subscription = models.Subscription;
const NewSubscription = models.NewSubscription;
var moment = require('moment');
// const Cleaners = models.Cleaners;
const packages = require("../models/packages");
const NotificationController = require("./notificationController");
const { ISO_8601 } = require("moment");
const userController = require("./auth/userController");
const Attendance = require("../models/staff_attendance_model");
const CleaningCheck = require("../models/daily_cleaning_check");
const CustomerCars = require("../models/customer_cars");
const logger = require("../logger");
const TodayCleaner = models.TodayCleaner;
const Client = models.Client;
const HubDetail = models.HubDetail;
const Material = require("../models/material_item");
const Material_request = require("../models/material_request");
const uploadVideoImage = require("../middlewares/upload-video-image")

const AWS = require('aws-sdk');

AWS.config.update({
  region: process.env.region//'ap-south-1' // Set your desired AWS region
});
const getAlluserController = {

  async getAllUsers(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    // console.log(req.headers.authorization);
    try {
      let count = await User.countDocuments({ role: { $ne: 'customer' } });
      const user = await User.find({ role: { $ne: 'customer' } }).populate('locality_id').sort('-createdAt').skip(skip).limit(limit);
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }

      res.json({ status: true, message: "found", data: { count: count, users: user } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },
  // new api by bardhavar needs improve
  async searchUserByName(req, res, next) {
    try {
      let val = req.params.name;
      let user = await User.find({
        $or: [
          {
            "name": { $regex: val, $options: "i" },
          },
        ]
      }).populate("locality_id");
      if (user) {
        res.json({
          status: true,
          message: "user found",
          data: user,
        });
      } else {
        res.json({
          status: true,
          message: "no user found",
          data: user,
        });
      }
    } catch (err) {
      console.log(err);
    }

  },
  // new api by bardhavar
  async searchUserByContact(req, res, next) {
    try {
      let val = req.params.contact;
      let user = await User.find({ contact: val }).populate("locality_id");
      if (user) {
        res.json({
          status: true,
          message: "user found",
          data: user,
        });
      } else {
        res.json({
          status: true,
          message: "no user found",
          data: user,
        });
      }
    } catch (err) {
      console.log(err);
    }
  },
  //// old api changed by bardhavar api search user name/contact 
  async searchUsers(req, res, next) {
    try {
      let val = req.params.name;
      if (isNaN(val)) {
        let user = await User.find({ name: { $regex: val, $options: "i" } }).populate("locality_id");
        if (user) {
          res.json({
            status: true,
            message: "user found",
            data: user,
          });
        } else {
          res.json({
            status: true,
            message: "no user found",
            data: user,
          });
        }
      } else {
        let user = await User.find({ contact: val }).populate("locality_id");
        if (user) {
          res.json({
            status: true,
            message: "customer found",
            data: user,
          });
        } else {
          res.json({
            status: true,
            message: "no customer found",
            data: user,
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  },

  async searchLocalityInSub(req, res, next) {
    try {

      let localityId = req.params.id;
      const customerAddress = await CustomerAddress.find({ locality_id: localityId });
      let allSubscriptionData = [];
      let customerId;
      let promises = [];
      console.log("cus len", customerAddress.length);
      for (let c = 0; c < customerAddress.length; c++) {
        customerId = customerAddress[c].customer_id;
        const query = {
          $and: [
            { user_id: customerId },
            { "close_subscription": { $ne: "CLOSE" } }
          ]
        };
        let subscription = await Subscription.findOne(query).populate('user_id').populate('user_car_id').sort({ 'createdAt': -1 });
        if (subscription) {
          allSubscriptionData.push(subscription);
        }
      }

      await Promise.all(promises);

      return res.json({
        status: true,
        message: "user found",
        count: allSubscriptionData.length,
        data: allSubscriptionData,
      });
    } catch (err) {
      console.log(err);
      return next(err);
    }
  },
  async searchLocalityInDueSub(req, res, next) {
    try {
      let localityId = (req.params.id).trim();
      console.log(localityId);
      const customerAddress = await CustomerAddress.find({ locality_id: localityId });
      let dueSubscriptionData = [];
      let customerId;
      let promises = [];
      var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
      let expiryDate = new Date(new Date(upcomingDueDate).toISOString());
      console.log("cus len", customerAddress.length);
      for (let c = 0; c < customerAddress.length; c++) {
        customerId = customerAddress[c].customer_id;
        const query = {
          $and: [
            { $expr: { $eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"] } },
            { $expr: { $lte: [{ $arrayElemAt: ["$date.end_date", -1] }, expiryDate] } },
            { user_id: customerId },
            { "close_subscription": { $ne: "CLOSE" } }
          ]
        };
        let subscription = await Subscription.findOne(query).populate('user_id').populate('user_car_id').sort('-createdAt');
        if (subscription) {
          dueSubscriptionData.push(subscription);
        }
      }

      await Promise.all(promises);

      return res.json({
        status: true,
        message: "user found",
        count: dueSubscriptionData.length,
        data: dueSubscriptionData,
      });

    } catch (err) {
      console.log(err);
      return next(err);
    }
  },

  async getAllSubscriptions(req, res, next) {
    try {
      var limit = parseInt(req.query.limit);
      var pageNumber = parseInt(req.query.page);
      const skip = (pageNumber - 1) * limit;
      // limit = limit == -1 ? 10000 : limit;
      // var resultsPerPage = limit >= 0 ? parseInt(limit) : 10;
      let count = await Subscription.find({ "close_subscription": { $ne: "CLOSE" } }).countDocuments();
      const user = await Subscription.find({ "close_subscription": { $ne: "CLOSE" } }).populate('user_id').populate('user_car_id').skip(skip).limit(limit).sort('-createdAt');
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: count, users: user } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },
  async getAllCloseSubscriptions(req, res, next) {

    try {
      var limit = parseInt(req.query.limit);
      var pageNumber = parseInt(req.query.page);
      const skip = (pageNumber - 1) * limit;
      let count = await Subscription.find({ 'close_subscription': "CLOSE" }).countDocuments();
      const user = await Subscription.find({ 'close_subscription': "CLOSE" }).populate('user_id').populate('user_car_id').skip(skip).limit(limit).sort('-createdAt');
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: count, users: user } });
    } catch (err) {
      return next(err);
    }
  },
  async setCloseSubscriptions(req, res, next) {

    try {
      let subscriptionId = req.params.id;
      const user = await Subscription.findOneAndUpdate({ _id: subscriptionId }, { $set: { "close_subscription": "CLOSE" } });
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { users: user } });
    } catch (err) {
      return next(err);
    }
  },

  // filter startDate and endDate in Subscription
  async filterDateSubscription(req, res, next) {
    try {
      const subscription = await Subscription.find({
        $and: [
          {
            createdAt: {
              $gte: new Date(new Date(req.body.startDate).setHours(0, 0, 0)),
              $lte: new Date(new Date(req.body.endDate).setHours(23, 59, 59))
            }
          },
          { "close_subscription": { $ne: "CLOSE" } },
        ]
      }).populate('user_id').populate('user_car_id').sort({ createdAt: 'desc' })
      if (!subscription) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { subscription: subscription } });
    } catch (err) {
      return next(err);
    }
  },


  async getNewAllDueSubscriptions(req, res, next) {
    // Test API : Not in use of Admin and APP
    console.log('function | Get New All Due Subscription');
    try {
      const allSubscription = await Subscription.find();
      // console.log("Total Subscription:",allSubscription.length);
      allSubscription.forEach(async function (data) {
        // console.log("Inside For Each One:");
        let subscriptionId = data._id;
        var dateSubArray = [];
        var subscriptionDate = data.date;
        subscriptionDate.forEach(function (d) {
          // console.log("Inside For Each Two:");
          var startDate = d.start_date;
          var endDate = d.end_date;
          console.log("startDate : ", startDate);
          console.log("endDate ", endDate);
          // first step when in model type is string and update in subscription
          let changeStartDate = moment(startDate, "DD-MM-YYYY").format('YYYY-MM-DD');
          let changeEndDate = moment(endDate, "DD-MM-YYYY").format('YYYY-MM-DD');
          // second step fetch startdate and enddate and update as comming date 
          dateSubArray.push(d);
        });
        // console.log(dateSubArray);
        // let updateSubscription = await Subscription.findOneAndUpdate({"_id":subscriptionId}, {$set: {"date":dateSubArray}});
        // console.log(updateSubscription.date);
        // res.json({dateSubArray: dateSubArray });
      });
      // console.log("End Looping");
      res.json({ data: allSubscription.length, allSubscription: allSubscription });
      if (allSubscription.length <= 0) {
        return next(CustomErrorHandler.notFound());
      }

    } catch (err) {
      console.log(err)
      return next(err);
    }
  },

  async getAllDueSubscriptions(req, res, next) {
    let currentDate = new Date();
    let start_date = currentDate
    start_date = moment(start_date).format("DD-MM-YYYY");
    let expiryDate = moment(start_date, "DD-MM-YYYY").add(10, 'days');
    expiryDate = moment(expiryDate).format("DD-MM-YYYY");
    console.log("start_date" + start_date);
    console.log("expiryDate" + expiryDate);
    try {
      var limit = parseInt(req.query.limit);
      var pageNumber = parseInt(req.query.page);
      const skip = (pageNumber - 1) * limit;
      // limit = limit == -1 ? 10000 : limit;
      // var resultsPerPage = limit >= 0 ? parseInt(limit) : 10;
      // let count = await Subscription.countDocuments({ $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } });
      let count = await Subscription.countDocuments();
      const subscription = await Subscription.find({ "date.end_date": { $gte: start_date, $lte: expiryDate } }).skip(skip).limit(limit).sort('-createdAt');
      if (!subscription) {
        return next(CustomErrorHandler.notFound());
      }

      res.json({ status: true, message: "found", data: { count: count, users: subscription } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async getAllCleaners(req, res, next) {
    console.log(req.headers.authorization);
    try {
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      let count = await User.countDocuments({ role: { $eq: 'Cleaner' } });
      const user = await User.find({ role: { $eq: 'Cleaner' } }).skip(skip).limit(limit).sort('-createdAt');
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count, users: user } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },


  // Supervisor

  async getCleanerWithLocality(req, res, next) {
    try {
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      const locality = req.body.locality;
      let local = [];
      if (locality) {
        JSON.parse(locality).map((v) => {
          local.push(v);
        });
      }


      let count = await User.countDocuments({ role: { $eq: 'Cleaner' }, locality_name: { $in: local } });
      // const user = await User.find(query ).skip(skip).limit(limit).sort('-createdAt');
      const user = await User.find({ role: { $eq: 'Cleaner' }, locality_name: { $in: local } }).skip(skip).limit(limit).sort('-createdAt');
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      // console.log(user, "Data");
      res.json({ status: true, message: "found", data: { count, users: user } });
    } catch (err) {
      return next(err);
    }
  },

  async getCleanerWithAttendance(req, res, next) {
    let userId = req.params.id;
    try {
      const user = await User.find({ _id: userId });
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      const attendance = await Attendance.find({ user_id: userId }).limit(30).sort('-createdAt');
      if (!attendance) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { users: user, attendance: attendance } });
      // res.json({data : user});
    } catch (error) {
      return next(error);
    }

  },

  async getTodayAttendance(req, res, next) {
    let userId = req.query.id;
    let date = req.query.date;
    try {
      const user = await User.find({ _id: userId });
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      const attendance = await Attendance.find({ user_id: userId, date: date });
      if (!attendance) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { users: user, attendance: attendance } });
      // res.json({data : user});
    } catch (error) {
      return next(error);
    }

  },


  async addAttendance(req, res, next) {
    const _id = req.body.user_id;
    const in_time = req.body.in_time;
    const out_time = req.body.out_time;
    const date = req.body.date;
    const remark = req.body.remark;
    let attendance = new Attendance({
      in_time: req.body.in_time,
      out_time: req.body.out_time,
      date: req.body.date,
      user_id: req.body.user_id,
      remark: req.body.remark,
    })
    try {
      const result = await Attendance.findOne({ user_id: _id, date: date });
      if (result) {
        let filter = { user_id: _id, date: date };
        const updateData = await Attendance.findOneAndUpdate(filter, { in_time, out_time, remark });
        console.log(updateData, "result");
        console.log("inside");
        res.json({ data: { updateData } });

      } else {
        attendance.save();
        res.json({ data: { attendance } });
      }

    } catch (error) {
      return next(error);
    }
  },

  async findOneAttendance(req, res, next) {
    const user_id = req.params.id;
    try {
      const data = await Attendance.findOne({ user_id: user_id });
      res.json({ data: { data } });
    } catch (error) {
      return next(error);
    }
  },

  async findAttendance(req, res, next) {
    try {
      const data = await Attendance.find();
      res.json({ data: { data } });
    } catch (error) {
      return next(error);
    }
  },

  // async deleteAttendance (req, res){
  //   let _id = req.params.id;
  //   await Attendance.deleteOne({_id: _id}, function(err, result){
  //     if(err)throw(err)
  //     else {
  //       res.json({data: {result}});
  //     }
  //   })
  // },

  // async deletedaily(req, res){
  //   await CleaningCheck.deleteMany();
  //   res.json({msg:"Deleted"});
  // },

  // async findDailyCleaning (req, res){
  //   const data = await CleaningCheck.find();
  //   res.json({data: {data}});
  // },



  async dailyCleaningNotification(req, res, next) {

    const userId = req.body._id;
    const exterior = req.body.exterior;
    const interior = req.body.interior;
    try {

      const data = [];

      if (exterior) {
        const data = [];

        data["userId"] = userId;
        data["type"] = config.DAILY_CLEANING_DONE;
        data["title"] = "EXTERIOR CAR CLEANING";
        data["message"] = "Greetings and Welcome to GIGIE, your exterior car cleaning has been done.";
        NotificationController.sendNotification(data);
      }

      if (interior) {
        const data = [];

        data["userId"] = userId;
        data["type"] = config.DAILY_CLEANING_DONE;
        data["title"] = "INTERIOR CAR CLEANING";
        data["message"] = "Greetings and Welcome to GIGIE, your interior car cleaning has been done.";
        NotificationController.sendNotification(data);
      }

      res.json({ data: { data } });

    } catch (error) {
      return next(error);
    }
  },


  async getDailyCheckWithId(req, res, next) {
    let _id = req.params.id;
    try {
      const daily = await CleaningCheck.find({ customer_id: _id });
      if (!daily) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { dailyCheck: daily } });
    } catch (error) {
      return next(error);
    }
  },


  async supportDailyCheck(req, res, next) {
    let customer_id = req.params.id;
    try {
      const result = await Support.find({ customer_id: customer_id, status: { $ne: 'Resolved' } });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { dailySupportCheck: result } });
    } catch (error) {
      return next(error);
    }
  },

  async getAllSupervisor(req, res, next) {
    console.log(req.headers.authorization);
    try {
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      let count = await User.countDocuments({ role: { $eq: 'Supervisor' } });
      const user = await User.find({ role: { $eq: 'Supervisor' } }).skip(skip).limit(limit).sort('-createdAt');
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count, users: user } });
    } catch (err) {
      return next(err);
    }
  },


  async searchSupervisor(req, res, next) {
    try {
      let val = req.params.name;
      if (isNaN(val)) {
        let customer = await User.find({ "name": { $regex: val, $options: "i" }, role: { $eq: "Supervisor" } }).populate("locality_id");
        if (customer) {
          res.json({
            status: true,
            message: "Supervisor found",
            data: customer,
          });
        } else {
          res.json({
            status: true,
            message: "no Supervisor found",
            data: customer,
          });
        }
      } else {
        let customer = await User.find({ contact: val, role: { $eq: "Supervisor" } }).populate("locality_id");
        if (customer) {
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        } else {
          res.json({
            status: true,
            message: "no customer found",
            data: customer,
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  },


  async dailyCleaningCheck(req, res, next) {

    const _id = req.body.customer_id;
    const exterior = req.body.exterior;
    const interior = req.body.interior;
    const date = req.body.date;

    let cleaningCheck = new CleaningCheck({
      exterior: req.body.exterior,
      interior: req.body.interior,
      customer_id: req.body.customer_id,
      date: req.body.date,
    })
    try {
      const result = await CleaningCheck.findOne({ customer_id: _id, date: date });
      if (result) {
        console.log("inside");
        let filter = { customer_id: _id, date: date };
        if (exterior == true || exterior == false) {
          await CleaningCheck.findOneAndUpdate(filter, { exterior, date });

        }
        if (interior == true || interior == false) {
          await CleaningCheck.findOneAndUpdate(filter, { interior, date });

        }
        const updateData = await CleaningCheck.findOne({ customer_id: _id, date: date });
        // console.log(updateData,"inside");
        res.json({ data: { updateData } });
      } else {
        const daily_cleaning_check = cleaningCheck.save();
        res.json({ data: { daily_cleaning_check } });
      }

    } catch (error) {
      return next(error);
    }
  },

  // Cleaning check 
  async addCleaningFromApp(req, res, next) {
    let date = req.body.date;

    console.log("*********************************************************************");

    var resultData = [];
    try {
      for (let i = 0; i < req.body.exterior.length; i++) {
        let _id = req.body.exterior[i].customer_id._id;
        let exterior = req.body.exterior[i].dailyCheck.exterior;
        let interior = req.body.interior[i].dailyCheck.interior;
        let car_remark = req.body.exterior[i].dailyCheck.car_remark;

        let cleaningCheck = new CleaningCheck({
          exterior: req.body.exterior[i].dailyCheck.exterior,
          interior: req.body.interior[i].dailyCheck.interior,
          customer_id: req.body.exterior[i].customer_id._id,
          car_remark: req.body.exterior[i].dailyCheck.car_remark,
          date: date,
        })

        const result = await CleaningCheck.findOne({ customer_id: _id, date: date });
        if (result) {
          console.log("inside");
          let filter = { customer_id: _id, date: date };
          if (exterior == true || exterior == false) {
            await CleaningCheck.findOneAndUpdate(filter, { exterior, date });

            if (exterior) {
              const data = [];

              data["userId"] = _id;
              data["type"] = config.DAILY_CLEANING_DONE;
              data["title"] = "EXTERIOR CAR CLEANING";
              data["message"] = "Greetings and Welcome to GIGIE, your exterior car cleaning has been done.";
              NotificationController.sendNotification(data);
            }

          }
          if (interior == true || interior == false) {
            await CleaningCheck.findOneAndUpdate(filter, { interior, date });

            if (interior) {
              const data = [];

              data["userId"] = _id;
              data["type"] = config.DAILY_CLEANING_DONE;
              data["title"] = "INTERIOR CAR CLEANING";
              data["message"] = "Greetings and Welcome to GIGIE, your interior car cleaning has been done.";
              NotificationController.sendNotification(data);
            }

          }
          if (car_remark) {
            await CleaningCheck.findOneAndUpdate(filter, { car_remark, date });
          }
          const updateData = await CleaningCheck.findOne({ customer_id: _id, date: date });
          resultData.push(updateData);
        } else {
          const daily_cleaning_check = cleaningCheck.save();
          const updateData = await CleaningCheck.findOne({ customer_id: _id, date: date });
          resultData.push(updateData);
        }

      }

      console.log("*********************************************************************");
      res.json({ data: { resultData } });

    } catch (error) {
      return next(error);
    }
  },

  async cleaningTime(req, res, next) {
    const _id = req.body.customer_id;
    const date = req.body.date;
    try {
      const user = await CleaningCheck.findOne({ customer_id: _id, date: date });
      res.json({ data: { user } });
    } catch (error) {
      return next(error);
    }
  },

  async getCleanerDailyCheck(req, res, next) { // same 
    var userId = req.body._id;
    var date = req.body.date;
    var dailyCheck;
    try {
      // const current = new Date();
      // const date = `${current.getDate()}/${current.getMonth()+1}/${current.getFullYear()}`;

      const order = await Orders.find({ 'user_id._id': userId }).populate("customer_locality_id");
      if (!order) {
        return next(CustomErrorHandler.notFound());
      }
      let orderArrayData = [];
      let promises = [];
      for (let i = 0; i < order.length; i++) {
        let orderId = order[i]._id;
        // let daily_car_clean = order[i].customer_id._id;
        // console.log(order[i].customer_id._id,"First");
        // console.log(daily_car_clean,"second");
        const query = {
          $and: [
            { "date.order_id": orderId },
            { close_subscription: { $ne: "CLOSE" } }
          ]
        }
        let sub = await Subscription.find(query).populate("user_id").populate("user_car_id");
        if (sub.length > 0) {

          const order = await Orders.findOne({ '_id': orderId }).populate("customer_locality_id");
          // let orderId = order[i]._id;
          let daily_car_clean = order.customer_id._id;
          const Check = await CleaningCheck.findOne({ 'customer_id': daily_car_clean, 'date': date });
          if (Check == null) {
            let cleaningCheck = new CleaningCheck({
              exterior: false,
              interior: false,
              image_sent: false,
              customer_id: daily_car_clean,
              date: date,
              car_remark_bool: false,
            })
            dailyCheck = cleaningCheck.save();
          } else {
            dailyCheck = await CleaningCheck.findOne({ 'customer_id': daily_car_clean, 'date': date }).populate("customer_id");
          }

          const customerCarDetail = await CustomerCars.findOne({ 'customer_id': daily_car_clean });
          const supportCheck = await Support.find({ customer_id: daily_car_clean, status: { $ne: 'Resolved' } }).populate('customer_car_id').populate('user_id').populate('customer_id');
          order.set('supportCheck', supportCheck, { strict: false });
          order.set('customerCarDetail', customerCarDetail, { strict: false });
          order.set('dailyCheck', dailyCheck, { strict: false });
          orderArrayData.push(order);
        }
      }
      await Promise.all(promises);
      res.json({ status: true, message: "found", data: { count: orderArrayData.length, users: orderArrayData } });
    } catch (err) {
      console.log(err);
      return next(err);

    }
  },

  async addB2CVideoImage(req, res, next) {
    try {


      let img = req.file;
      console.log(img, "image");
      let video_image = `${process.env.APP_URL}/uploads/${img.filename}`

      let id = req.body.customer_id;
      let image_sent = true;
      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
      console.log(date, id, "id");

      const filter = {
        customer_id: id, date: date
      }

      const temp = await CleaningCheck.findOne(filter);
      console.log(temp, "temp");
      const result = await CleaningCheck.findOneAndUpdate(filter, { video_image, image_sent });
      console.log(result, "result");
      res.json(result);

    } catch (error) {
      console.log(error);
      res.json(error);
    }
  },

  async addCarRemark(req, res, next) {
    try {
      let id = req.body.customer_id;
      let car_remark = req.body.car_remark;
      let car_remark_bool = true;
      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;

      const filter = {
        customer_id: id, date: date
      }
      const result = await CleaningCheck.findOneAndUpdate(filter, { car_remark, car_remark_bool });
      res.json(result);

    } catch (error) {
      console.log(error);
      res.json(error);
    }
  },

  async b2cAllCleaner(req, res, next) {
    try {
      let local = req.body.locality;
      console.log(local, "local")

      let count = await User.countDocuments({ role: { $eq: 'Cleaner' }, locality_name: local });
      const result = await User.find({ role: { $eq: 'Cleaner' }, locality_name: local });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { count, result } });
    } catch (error) {
      console.log(error)
    }
  },

  async attendacneForB2C(req, res, next) {
    try {

      const limit = parseInt(req.query.limit) || 20;
      const page = parseInt(req.query.page) || 1;
      const skip = (page - 1) * limit;

      const today = new Date();
      const year = today.getFullYear();
      const month = today.getMonth() + 1;
      const lastDate = new Date(year, month, 0);

      const month1 = today.getMonth() + 1;
      const firstDate = new Date(year, month1 - 1, 1);

      let count = await User.countDocuments({ role: { $eq: 'Cleaner' } });
      const cleaners = await User.find({ role: { $eq: "Cleaner" } }).skip(skip).limit(limit);
      let result = [];
      for (let i = 0; i < cleaners.length; i++) {
        let id = cleaners[i]._id;
        console.log(id, "id")
        let data = await Attendance.find({
          user_id: id, createdAt: {
            $gte: firstDate,
            $lt: lastDate
          }
        })

        let dd = {
          'user': cleaners[i],
          'attendace': data
        }
        result.push(dd);
      }
      res.json({ data: { count, result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getAttendanceBetween(req, res, next) {
    try {
      let startDate = new Date(req.body.filterStartDate);
      let endDate = new Date(req.body.filterEndDate);

      let local = req.body.locality;

      // const cleaner = await User.findOne({ _id: id });
      const result = [];
      let remark = [];
      let AllCleaner = await User.find({ role: { $eq: 'Cleaner' }, locality_name: { $in: local } });
      for (let i = 0; i < AllCleaner.length; i++) {

        let currentDate = new Date(startDate);
        let result1 = [];
        let count = 0;

        while (currentDate <= endDate) {

          const targetDate = new Date(currentDate);

          let date = `${targetDate.getDate()}/${targetDate.getMonth() + 1}/${targetDate.getFullYear()}`;
          const query = {
            user_id: AllCleaner[i].id,
            date: date,
          };
          const dataForCurrentDate = await Attendance.findOne(query);
          if (dataForCurrentDate?.remark) count++;


          let dd = {
            'name': AllCleaner[i].name,
            'attendance': dataForCurrentDate,
            'date': date
          }


          result1.push(dd);

          currentDate.setDate(currentDate.getDate() + 1);

        }

        remark.push(count);

        result.push(result1)
      }





      res.json({ data: { result, remark } })

    } catch (error) {
      console.log(error);
    }
  },

  async getAllReportB2C(req, res, next) {
    const locality = req.body.locality;
    const date = req.body.date;
    let report = await User.aggregate([
      {
        $match: {
          $and: [
            {
              role: "Cleaner", locality_name: { $in: locality }
            }
          ]
        }
      },
      {
        $lookup: {
          from: "orders",
          let: {
            s_id: { $toString: "$_id" }
          },
          as: "ordersData",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$user_id._id", "$$s_id"] },
                  ]
                }
              }
            }
          ],

        },
      },
      {
        $unwind: {
          path: "$ordersData",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $lookup: {
          from: "cleaningchecks",
          let: {
            customer_id: { $toObjectId: "$ordersData.customer_id._id" }
          },
          as: "cleaningdeatils",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$customer_id", "$$customer_id"] },
                    { $eq: ["$date", date] },
                  ]
                }
              }
            }
          ],
        }
      },

      {
        $lookup: {
          from: "customercars",
          let: {
            s_id: { $toObjectId: "$ordersData.customer_car_id._id" }
          },
          as: "carsdetail",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$_id", "$$s_id"] },
                  ]
                }
              }
            }
          ],

        },
      },

      {
        $unwind: {
          path: "$cleaningdeatils",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          name: 1,
          order_id: "$ordersData._id",
          clearner_id: "$cleaningdeatils._id",
          customer_name: "$ordersData.customer_id.name",
          customer_car_number: "$ordersData.customer_car_id.registration_number",
          customer_car_name: "$ordersData.customer_car_id.car_model.name",
          cleaningdeatils: 1,
          interior_day: "$carsdetail.interior_day"

        }
      }
    ]);

    res.json({ status: true, message: "found", data: { report } })

  },

  async countDataforApp(req, res, next) {
    const locality = req.body.locality;
    const date = req.body.date;

    let pageLimit = parseInt(req.query.pageLimit) || 20;
    let pageNumber = parseInt(req.query.pageNumber) || 1;

    let report = await User.aggregate([
      {
        $match: {
          $and: [
            {
              role: "Cleaner", locality_name: { $in: locality }
            }
          ]
        }
      },
      {
        $lookup: {
          from: "orders",
          let: {
            s_id: { $toString: "$_id" }
          },
          as: "ordersData",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$user_id._id", "$$s_id"] },
                  ]
                }
              }
            }
          ],

        },
      },
      {
        $unwind: {
          path: "$ordersData",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $lookup: {
          from: "cleaningchecks",
          let: {
            customer_id: { $toObjectId: "$ordersData.customer_id._id" }
          },
          as: "cleaningdeatils",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$customer_id", "$$customer_id"] },
                    { $eq: ["$date", date] },
                  ]
                }
              }
            }
          ],
        }
      },

      {
        $lookup: {
          from: "customercars",
          let: {
            s_id: { $toObjectId: "$ordersData.customer_car_id._id" }
          },
          as: "carsdetail",
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$_id", "$$s_id"] },
                  ]
                }
              }
            }
          ],

        },
      },

      {
        $unwind: {
          path: "$cleaningdeatils",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          name: 1,
          order_id: "$ordersData._id",
          clearner_id: "$cleaningdeatils._id",
          customer_name: "$ordersData.customer_id.name",
          customer_car_number: "$ordersData.customer_car_id.registration_number",
          customer_car_name: "$ordersData.customer_car_id.car_model.name",
          cleaningdeatils: 1,
          interior_day: "$carsdetail.interior_day"

        }
      }
    ]);

    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var dayName = "";
    dayName = days[new Date().getDay()];

    let totalCars = report.length;
    let cleanedCars = 0;
    let totalInterior = 0;
    let interiorDone = 0;
    for (let i = 0; i < report.length; i++) {
      if (report[i].cleaningdeatils?.exterior) cleanedCars++;
      if (report[i].interior_day[0] === dayName) totalInterior++;
      if (report[i].cleaningdeatils?.interior) interiorDone++;
    }


    const support = await CustomerAddress.aggregate([
      {
        $match: {
          $and: [
            {
              locality_name: { $in: locality }
            }
          ]
        }
      },
      {
        $lookup: {
          from: "supports",
          localField: "customer_id",
          foreignField: "customer_id",
          as: "supportdetails",
        }
      },
      {
        $lookup: {
          from: "customers",
          localField: "customer_id",
          foreignField: "_id",
          as: "customersdetail",
        }
      },
      {
        $match: {
          $and: [
            {
              "supportdetails.status": { $ne: "Resolved" }
            }
          ]
        }
      },
      {
        $unwind: {
          path: "$supportdetails",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $lookup: {
          from: "customercars",
          localField: "supportdetails.customer_car_id",
          foreignField: "_id",
          as: "carsdetail",
        }
      },
      {

        $sort: { "supportdetails.createdAt": -1 }

      },
      {
        $facet: {
          metadata: [
            { $count: "totalResults" },
            { $addFields: { page: pageNumber, limit: pageLimit } },
          ],
          result: [
            { $skip: (pageNumber - 1) * pageLimit },
            { $limit: pageLimit },
          ],
        },
      },
    ])

    let suportCount = support?.[0]?.metadata?.[0]?.totalResults;
    console.log(suportCount, "suportCount");



    const DATA1 = [

      {

        title: 'Total Cars',

        num: totalCars,

      },

      {

        title: 'Cleaned cars',

        num: cleanedCars,

      },

      {

        title: 'Total Interior',

        num: totalInterior,

      },

      {

        title: 'Interior Done',

        num: interiorDone,

      },

      {

        title: 'Unresolved Support',

        num: suportCount,

      },

    ];


    res.json({ status: true, message: "found", data: { DATA1 } })

  },

  // async searchClener(req, res, next) {
  //   let val= req.query.name;
  //   Cleaners.find({"name":{'$regex': new RegExp(val, "i")},"status":"active"}).exec((err,Cleaners) =>{
  //   //Cleaners.find({$where: 'this.contact.toString().match(new RegExp(val, "i"))'}, function(err,Cleaners) {

  //     if (err){
  //       res.json({
  //         status: true,
  //         message: err,
  //         data: err,
  //       });
  //     }else{
  //         if (Cleaners.length>0){
  //         res.json({
  //           status: true,
  //           message: "Cleaners found",
  //           data: Cleaners,
  //         });
  //       }else{
  //         Cleaners.aggregate([
  //           {$addFields: {number: {$toString: '$contact'}}},
  //           {$match: {number: new RegExp(val, "i")}}
  //           ],function(err,Cleaners){
  //             if (err){
  //               res.json({
  //                 status: true,
  //                 message: err,
  //                 data: err,
  //               });

  //             }else{
  //               res.json({
  //                 status: true,
  //                 message: "Cleaners found",
  //                 data: Cleaners,
  //               });
  //             }
  //           });
  //       }
  //     }
  // });

  // },

  async getCleanerDetails(req, res, next) {
    var userId = req.body._id;

    try {
      console.log("customerCarDetail", req.body);
      const order = await Orders.find({ 'user_id._id': userId }).populate("customer_locality_id");
      if (!order) {
        return next(CustomErrorHandler.notFound());
      }
      let orderArrayData = [];
      let promises = [];
      for (let i = 0; i < order.length; i++) {
        let orderId = order[i]._id;
        const query = {
          $and: [
            { "date.order_id": orderId },
            { close_subscription: { $ne: "CLOSE" } }
          ]
        }
        let sub = await Subscription.find(query).populate("user_id").populate("user_car_id");
        if (sub.length > 0) {
          const order = await Orders.findOne({ '_id': orderId }).populate("customer_locality_id");
          let customerCar_id = order.customer_id._id;
          console.log(customerCar_id, "id");
          const customerCarDetail = await CustomerCars.findOne({ 'customer_id': customerCar_id });
          // logger.info(`customerCarDetail ${customerCarDetail}`);
          order.set('customerCarDetail', customerCarDetail, { strict: false });
          orderArrayData.push(order)
        }
      }
      await Promise.all(promises);
      // console.log(orderArrayData);
      res.json({ status: true, message: "found", data: { count: orderArrayData.length, users: orderArrayData } });
    } catch (err) {
      console.log(err);
      return next(err);

    }
  },

  async getone(req, res, next) {
    var userid = req.params.id;
    try {
      const user = await User.findById(userid);
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async update(req, res) {
    var userid = req.params.id;
    let { name, email, password, contact, address } = req.body;
    let pass = req.body.password;
    password = await bcrypt.hash(pass, 10);

    var updateuser = User.findByIdAndUpdate(userid, {
      name,
      email,
      password,
      contact,
      address,
    });
    updateuser.exec(function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "update User",
        data: {
          name,
          email,
          password,
          contact,
          address,
        },
      });
    });
  },

  async updateSubscription(req, res) {
    // only update start and end Date of subscription
    // var subscriptionId = req.params.subscriptionId;
    let { start_date, end_date, date, subscriptionId } = req.body;
    console.log('updateSubscription');
    console.log("subscriptionId" + subscriptionId);
    start_date = moment(start_date, "DD-MM-YYYY").toISOString();
    end_date = moment(end_date, "DD-MM-YYYY").toISOString();
    console.log(start_date);
    console.log(end_date);
    var updateSubscription = Subscription.updateOne({ '_id': subscriptionId }, {
      $set:
        { "date": date }
    });
    console.log(updateSubscription);
    updateSubscription.exec(function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "Update Subscription",
        data: null
      });
    });
  },

  async destroy(req, res) {
    var userid = req.params.id;
    User.findOneAndRemove({ _id: userid }, function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "Delete User",
        data: data,
      });
    });
  },

  async getAllSupport(req, res, next) {
    console.log('getAllSuport');
    console.log(req.headers.authorization);
    console.log(req.query.limit + req.query.limit)
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Support.find({ status: { $ne: 'Resolved' } }).countDocuments();
      const support = await Support.find({ status: { $ne: 'Resolved' } }).skip(skip).limit(limit)
        .populate('customer_id').populate('customer_car_id').populate('user_id').populate('locality_id').sort('-createdAt');
      if (!support) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count, support: support } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async findallsupport(req, res) {
    try {
      const locality = req.body.locality;
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      let finaldata = [];
      let supportResult = await Support.find({ customer_id: { $ne: null }, status: { $ne: 'Resolved' } }).sort('-createdAt').populate('customer_car_id').populate('user_id');
      let temp = await CustomerAddress.find({ customer_id: { $ne: null }, locality_name: locality }).skip(skip).limit(limit);
      const obj = temp.reduce((acc, item) => {
        acc[item.customer_id] = item;
        return acc;
      }, {});

      const filteredArray = supportResult.filter((item) => obj.hasOwnProperty(item.customer_id));
      const count = filteredArray.length;
      console.log(filteredArray.length, "count");
      for (let i = 0; i < filteredArray.length; i++) {
        const final = await Support.findOne({ customer_id: { $ne: null }, "_id": filteredArray[i]._id }).populate('customer_id').populate('customer_car_id').populate('user_id').sort('-createdAt');
        finaldata.push(final);
      }
      res.json({ data: { count, finaldata } });

    } catch (err) {
      console.log(err);
    }
  },

  // filter startDate and endDate in Support
  async filterDateSupport(req, res, next) {
    try {

      const support = await Support.find({
        createdAt: {
          $gte: new Date(new Date(req.body.startDate).setHours(0, 0, 0)),
          $lt: new Date(new Date(req.body.endDate).setHours(23, 59, 59))
        }
      }).populate('customer_id').populate('customer_car_id').populate('user_id').sort({ createdAt: 'desc' })
      if (!support) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: support.length, support: support } });
    } catch (err) {
      return next(err);
    }
  },

  async getAllResolvedSupport(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Support.countDocuments({ status: { $eq: 'Resolved' } });
      const support = await Support.find({ status: { $eq: 'Resolved' } }).populate('customer_id')
        .populate('customer_car_id').populate('user_id').skip(skip).limit(limit).sort('-createdAt');
      if (!support) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: count, support: support } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async getOneOrder(req, res, next) {
    const id = req.query.id;
    try {
      const result = await Orders.find({ 'customer_id._id': id });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getTiming() {
    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);

    console.log("startTime", startTime, "endTime", endTime, "cuurentHour", currentHour);
    currentHour = currentHour.getHours();
    console.log(currentHour, "currentHour");
    if (currentHour < 12) {
      console.log("if")

      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
      console.log("startTime", startTime, "endTime", endTime);
    } else {
      console.log(" else ")
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }
    console.log(startTime, " Timing ", endTime);
    return { startTime, endTime };
  },


  async getAllTodayCleaner(req, res, next) {
    try {
      let { startTime, endTime } = await getAlluserController.getTiming();
      console.log(startTime, " getAllTodayCleaner ", endTime);


      let count = await TodayCleaner.countDocuments({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      });
      const result = await TodayCleaner.find({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      }).populate('cleaner_id').sort('-createdAt');

      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { count, result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getTodayCleaner(req, res, next) {

    // logger.info('API started getTodayCleaner');
    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);

    // logger.info(`getTodayCleaner currentHour ${currentHour}  `);

    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    currentHour = currentHour.getHours()
    // logger.info(`getTodayCleaner before if started ${currentHour}`);
    if (currentHour < 12) {
      console.log("if")
      // logger.info('getTodayCleaner inside if started');
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      // logger.info('getTodayCleaner else started');
      console.log("else")
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    // logger.info('getTodayCleaner after condition if-else-if started');
    const localiities = req.body.locality;
    // const locality = JSON.stringify(localiities);
    // let local = [];
    // if(locality){
    //   JSON.parse(locality).map((v)=>{
    //     local.push(v);
    //   });
    // }
    try {
      // logger.info(`getTodayCleaner startTime ${startTime}  `);
      // logger.info(`getTodayCleaner endTime ${endTime}  `);
      let count = await TodayCleaner.countDocuments({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }, locality_name: { $in: localiities }
      });
      const result = await TodayCleaner.find({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        },
        locality_name: { $in: localiities }
      }).populate('cleaner_id').sort('-createdAt');
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      // logger.info(`count ${count}`);
      res.json({ data: { count, result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getTodayCleanerClient(req, res, next) {
    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);
    currentHour = currentHour.getHours();

    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    if (currentHour < 12) {
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    const localiities = req.body.locality;
    const data = [];
    try {
      let count = await TodayCleaner.countDocuments({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }, locality_name: { $in: localiities }
      });
      const result = await TodayCleaner.find({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }, locality_name: { $in: localiities }
      }).populate('cleaner_id').sort('-createdAt');
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      for (let i = 0; i < result.length; i++) {
        let id = result[i].cleaner_id._id;
        const attendance = await Attendance.findOne({
          user_id: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        const user = await User.findOne({ _id: id });
        user.set('attendance', attendance, { strict: false });
        data.push(user);

      }
      res.json({ data: { count, data } });
    } catch (error) {
      console.log(error);
    }
  },

  async assignTodayCleaner(req, res, next) {

    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);
    currentHour = currentHour.getHours();

    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    if (currentHour < 12) {
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    const _id = req.body.cleaner_id;
    const cleaner_status = req.body.cleaner_status;
    const current = new Date();
    const locality = req.body.locality;
    let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
    let todayCleaner = new TodayCleaner({
      cleaner_status: req.body.cleaner_status,
      cleaner_id: req.body.cleaner_id,
      date: date,
      locality_name: locality,
    })
    try {
      const filter1 = {
        cleaner_id: _id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      }
      const data = await TodayCleaner.findOne(filter1);
      console.log(cleaner_status, "status")
      if (data?.cleaner_status == "Assign") {
        console.log(data, "data");
        res.json({ message: "Cleaner already assigned" })
      }
      if (data?.cleaner_status == "Unassign") {
        console.log("if")
        const result = await TodayCleaner.findOneAndUpdate(filter1, { cleaner_status });
        console.log(result, "result")
        res.json({ data: { result } });
      }
      if (!data) {
        console.log("if else")
        const result = await todayCleaner.save();
        if (!result) {
          return next(CustomErrorHandler.notFound());
        }
        res.json({ data: { result } });
      }
    } catch (error) {
      console.log(error);
    }
  },

  async getClenaerCarsB2b(req, res, next) {

    let _id = req.body._id;
    let date = req.body.date;
    const startTime = moment(date, 'DD/MM/YYYY').toDate();
    startTime.setUTCHours(6, 30, 0, 0);
    const endTime = moment(date, 'DD/MM/YYYY').toDate();
    endTime.setUTCDate(endTime.getUTCDate() + 1);
    endTime.setUTCHours(6, 30, 0, 0);

    console.log(startTime, "timing", endTime)

    try {
      const users = await TodayCleaner.findOne({
        cleaner_id: _id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      }).populate('cleaner_id');
      for (let i = 0; i < users?.client_cars?.length; i++) {
        let id = users.client_cars[i]._id;
        const dailycheck = await CleaningCheck.findOne({
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        let car = users.client_cars[i];
        car.exterior = dailycheck.exterior;
        car.interior = dailycheck.interior;
        car.date = dailycheck.date;
        car.customerCarId = dailycheck.customerCars;
        car.vacuum = dailycheck.vacuum;
        car.verify = dailycheck.verify;
        car.image_sent = dailycheck.image_sent;
        if (dailycheck.video_image) {
          car.video_image = dailycheck.video_image;
        }
      }

      if (!users) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { users } });
    } catch (error) {
      console.log(error);
    }

  },

  async getOneTodayCleaner(req, res, next) {
    let _id = req.params.cleaner_id;
    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);
    currentHour = currentHour.getHours();
    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    if (currentHour < 12) {
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    try {
      const result = await TodayCleaner.findOne({
        cleaner_id: _id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      }).populate('cleaner_id');
      for (let i = 0; i < result.client_cars.length; i++) {
        let id = result.client_cars[i]._id;
        const dailycheck = await CleaningCheck.findOne({
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        let car = result.client_cars[i];
        car.exterior = dailycheck.exterior;
        car.interior = dailycheck.interior;
        car.date = dailycheck.date;
        car.customerCarId = dailycheck.customerCars;
        car.vacuum = dailycheck.vacuum;
        car.verify = dailycheck.verify;
        car.image_sent = dailycheck.image_sent;
        car.cleaner_id = dailycheck.cleaner_id;
        if (dailycheck.video_image) {
          car.video_image = dailycheck.video_image;
        }
      }

      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async searchCarB2B(req, res, next) {
    let car_num = req.body.car_number;
    let locality = req.body.locality;
    // let local = [];
    // if(locality){
    //   JSON.parse(locality).map((v)=>{
    //     local.push(v);
    //   });
    // }
    try {
      let count = await CustomerCars.countDocuments({ "registration_number": { $regex: car_num, $options: "i" }, hub_name: locality });
      let result = await CustomerCars.find({ "registration_number": { $regex: car_num, $options: "i" }, hub_name: locality });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ data: { count, result } });
    } catch (error) {
      console.log(error);
    }
  },

  async addCarToCleaner(req, res, next) {
    let car_id = req.body.id;
    let cleaner_id = req.body.cleaner_id;
    const current = new Date();
    let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;

    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);
    currentHour = currentHour.getHours();
    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    if (currentHour < 12) {
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }


    try {
      let checkClean = await CleaningCheck.findOne({
        customerCars: car_id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      });
      if (checkClean) {
        res.json({ message: "Car already assigned" });
      } else {
        let cleaner = await TodayCleaner.findOne({
          cleaner_id: cleaner_id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        if (!cleaner) {
          return next(CustomErrorHandler.notFound());
        }
        else if (cleaner) {
          let carData = await CustomerCars.findOne({ _id: car_id });
          let cleaningCheck = new CleaningCheck({
            exterior: false,
            interior: false,
            customerCars: car_id,
            date: date,
            vacuum: false,
            verify: false,
            image_sent: false,
            cleaner_id: cleaner_id,
          })
          await cleaningCheck.save();
          cleaner.client_cars.push(carData);
        }
        let client_cars = cleaner.client_cars;
        const filter = {
          cleaner_id: cleaner_id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        }
        let result = await TodayCleaner.findOneAndUpdate(filter, { client_cars });
        res.json({ data: { result } });
      }
    } catch (error) {
      console.log(error);
    }
  },

  // Cleaning check for B2B
  async addCleaningForB2B(req, res, next) {
    var resultData = [];
    let currentHour = new Date();
    let cleaning_time = req.body.cleaning_time;
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);
    currentHour = currentHour.getHours();
    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    if (currentHour < 12) {
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    try {
      for (let i = 0; i < req.body.data.length; i++) {
        let _id = req.body.data[i].customerCarId;
        let exterior = req.body.data[i].exterior;
        let interior = req.body.data[i].interior;
        let date = req.body.data[i].date;
        let vacuum = req.body.data[i].vacuum;
        let verify = req.body.data[i].verify;

        let cleaningCheck = new CleaningCheck({
          exterior: req.body.data[i].exterior,
          interior: req.body.data[i].interior,
          customerCars: req.body.data[i].customerCarId,
          date: req.body.data[i].date,
          vacuum: req.body.data[i].vacuum,
          verify: req.body.data[i].verify,
        })

        const result = await CleaningCheck.findOne({
          customerCars: _id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        if (result) {
          console.log("inside");
          let filter = {
            customerCars: _id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          };
          if (exterior == true || exterior == false) {
            await CleaningCheck.findOneAndUpdate(filter, { exterior, date });
          }
          if (interior == true || interior == false) {
            await CleaningCheck.findOneAndUpdate(filter, { interior, date });
          }
          if (vacuum == true || vacuum == false) {
            await CleaningCheck.findOneAndUpdate(filter, { vacuum, date });
          }
          if (verify == true || verify == false) {
            await CleaningCheck.findOneAndUpdate(filter, { verify, date });
          }
          if (exterior == true && interior == true && vacuum == true) {
            await CleaningCheck.findOneAndUpdate(filter, { cleaning_time, date });
          }
          const updateData = await CleaningCheck.findOne({
            customerCars: _id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          });
          resultData.push(updateData);
        } else {
          const daily_cleaning_check = cleaningCheck.save();
          const updateData = await CleaningCheck.findOne({
            customerCars: _id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          });
          resultData.push(updateData);
        }

      }
      res.json({ data: { resultData } });
    } catch (error) {
      return next(error);
    }
  },

  async addNewCarB2B(req, res, next) {
    let reg_num = req.body.registration_number;
    try {
      const car = await CustomerCars.findOne({ registration_number: reg_num });
      if (car) {
        res.json({ message: 'Car Already Exists' });
      } else {
        const hub = await Localities.findOne({ name: req.body.hub_name });
        let customercars = new CustomerCars({
          registration_number: req.body.registration_number,
          car_model: req.body.car_model,
          car_type: req.body.car_type,
          hub_name: req.body.hub_name,
          hub_id: hub._id,
        })
        const result = await customercars.save();
        res.json({ data: { result } });
      }
    } catch (error) {
      console.log(error);
    }
  },

  async searchClient(req, res, next) {
    try {
      let val = req.params.name;
      if (isNaN(val)) {
        let client = await Client.find({ name: { $regex: val, $options: "i" } })
        if (client) {
          res.json({
            status: true,
            message: "client found",
            data: client,
          });
        } else {
          res.json({
            status: true,
            message: "no client found",
            data: client,
          });
        }
      } else {
        let client = await Client.find({ contact: val });
        if (client) {
          res.json({
            status: true,
            message: "client found",
            data: client,
          });
        } else {
          res.json({
            status: true,
            message: "no client found",
            data: client,
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  },

  async addNewCleanerApp(req, res, next) {
    try {
      logger.info('addNewCleanerApp started');
      let { name, contact, role, status, locality_id, locality_name, address } = req.body;
      const user = new User({
        name,
        contact,
        role,
        status,
        locality_id,
        locality_name,
        address,
        operation_type: "B2B",
      });
      logger.info('addNewCleanerApp before saved');
      user_details = await user.save();
      logger.info('addNewCleanerApp after saved');
      res.json({
        status: true,
        message: "User created successfully",
        data: { user_details },
      });
    } catch (error) {
      console.log(error);
    }
  },

  async searchCleanerApp(req, res, next) {
    try {
      logger.info('searchCleanerApp started');
      let val = req.body.name;
      let locality = req.body.locality;
      let local = [];
      if (locality) {
        JSON.parse(locality).map((v) => {
          local.push(v);
        });
      }
      if (isNaN(val)) {
        logger.info('searchCleanerApp before find cleaner from user table');
        let customer = await User.find({ "name": { $regex: val, $options: "i" }, role: { $eq: "Cleaner" }, locality_name: { $in: local } }).populate("locality_id");
        logger.info('searchCleanerApp after find cleaner from user table');
        if (customer) {
          logger.info('if cleaner found in searchCleanerApp');
          res.json({
            status: true,
            message: "cleaner found",
            data: customer,
          });
        } else {
          logger.info('else cleaner nottttttttttt found in searchCleanerApp');
          res.json({
            status: true,
            message: "no cleaner found",
            data: customer,
          });
        }
      }
    } catch (error) {
      console.log(error);
    }
  },

  async getLogoClient(req, res, next) {
    try {
      let locality = req.params.name;
      const result = await HubDetail.findOne({ locality_name: locality }).populate("client_id");
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async unassignCleaner(req, res, next) {
    try {
      let id = req.body.cleaner_id;
      let cleaner_status = req.body.cleaner_status;


      let currentHour = new Date();
      currentHour.setHours(currentHour.getHours() + 5);
      currentHour.setMinutes(currentHour.getMinutes() + 30);
      currentHour = currentHour.getHours();

      let startTime = new Date();
      startTime.setHours(startTime.getHours() + 5);
      startTime.setMinutes(startTime.getMinutes() + 30);
      let endTime = new Date();
      endTime.setHours(endTime.getHours() + 5);
      endTime.setMinutes(endTime.getMinutes() + 30);

      if (currentHour < 12) {
        startTime.setUTCDate(startTime.getUTCDate() - 1);
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCHours(6, 30, 0, 0);
      } else {
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCDate(endTime.getUTCDate() + 1);
        endTime.setUTCHours(6, 30, 0, 0);
      }

      let filter = {
        cleaner_id: id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      };
      const users = await TodayCleaner.find(filter);
      console.log(users, "user")
      for (let i = 0; i < users.length; i++) {
        const user = await TodayCleaner.findOneAndUpdate({ _id: users[i]._id }, { cleaner_status });
      }
      const result = await TodayCleaner.findOneAndUpdate(filter, { cleaner_status });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, data: { result } });

    } catch (error) {
      console.log(error);
    }
  },

  async getAllVerifiedCars(req, res, next) {
    try {
      let hub = req.query.hub;
      let currentHour = new Date();
      currentHour.setHours(currentHour.getHours() + 5);
      currentHour.setMinutes(currentHour.getMinutes() + 30);
      currentHour = currentHour.getHours();

      let startTime = new Date();
      startTime.setHours(startTime.getHours() + 5);
      startTime.setMinutes(startTime.getMinutes() + 30);
      let endTime = new Date();
      endTime.setHours(endTime.getHours() + 5);
      endTime.setMinutes(endTime.getMinutes() + 30);

      if (currentHour < 12) {
        startTime.setUTCDate(startTime.getUTCDate() - 1);
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCHours(6, 30, 0, 0);
      } else {
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCDate(endTime.getUTCDate() + 1);
        endTime.setUTCHours(6, 30, 0, 0);
      }

      let result = [];
      let customerCars = await CustomerCars.find({ hub_name: hub });
      for (let i = 0; i < customerCars.length; i++) {
        let id = customerCars[i]._id;
        let data = await CleaningCheck.findOne({
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }, verify: true
        }).populate("customerCars").populate("cleaner_id");
        if (data) {
          result.push(data);
        }
      }
      res.json({ status: true, data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getAllUnverifedCar(req, res, next) {
    try {
      let hub = req.query.hub;
      let currentHour = new Date();
      currentHour.setHours(currentHour.getHours() + 5);
      currentHour.setMinutes(currentHour.getMinutes() + 30);
      currentHour = currentHour.getHours();

      let startTime = new Date();
      startTime.setHours(startTime.getHours() + 5);
      startTime.setMinutes(startTime.getMinutes() + 30);
      let endTime = new Date();
      endTime.setHours(endTime.getHours() + 5);
      endTime.setMinutes(endTime.getMinutes() + 30);

      if (currentHour < 12) {
        startTime.setUTCDate(startTime.getUTCDate() - 1);
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCHours(6, 30, 0, 0);
      } else {
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCDate(endTime.getUTCDate() + 1);
        endTime.setUTCHours(6, 30, 0, 0);
      }

      let result = [];
      let customerCars = await CustomerCars.find({ hub_name: hub });
      for (let i = 0; i < customerCars.length; i++) {
        let id = customerCars[i]._id;
        let data = await CleaningCheck.findOne({
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }, verify: false, exterior: true, interior: true, vacuum: true
        }).populate("customerCars").populate("cleaner_id");
        if (data) {
          result.push(data);
        }
      }
      res.json({ status: true, data: { result } });
    } catch (error) {
      console.log(error);
    }
  },


  async addClientVerify(req, res, next) {
    try {
      let data = req.body.data;
      let verified_by = req.body.username;
      let verification_time = req.body.verification_time;

      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;

      // const path = '.././resources/clientlogo/'+Date.now()+'.png' 
      // const base64Data = imgdata.replace(/^data:([A-Za-z-+/]+);base64,/, '');
      // const b = Buffer.from(base64Data, 'base64');
      //         fs.writeFile('imagegggg.png',b,function(err){
      //           if(!err){
      //             console.log("file is created")
      //           }
      //         });

      let currentHour = new Date();
      currentHour.setHours(currentHour.getHours() + 5);
      currentHour.setMinutes(currentHour.getMinutes() + 30);
      currentHour = currentHour.getHours();

      let startTime = new Date();
      startTime.setHours(startTime.getHours() + 5);
      startTime.setMinutes(startTime.getMinutes() + 30);
      let endTime = new Date();
      endTime.setHours(endTime.getHours() + 5);
      endTime.setMinutes(endTime.getMinutes() + 30);

      if (currentHour < 12) {
        startTime.setUTCDate(startTime.getUTCDate() - 1);
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCHours(6, 30, 0, 0);
      } else {
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCDate(endTime.getUTCDate() + 1);
        endTime.setUTCHours(6, 30, 0, 0);
      }

      for (let i = 0; i < data.length; i++) {
        let verify = data[i].verify;
        let id = data[i].customerCars._id;
        let signature = req.body.signImage;

        let filter = {
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        };
        if (verify == true || verify == false) {
          await CleaningCheck.findOneAndUpdate(filter, { verify, date, signature, verified_by, verification_time });
        }
      }
      res.json({ status: true, message: "Updated" })
    } catch (error) {
      console.log(error);
    }
  },

  async getCordinate(req, res, next) {
    try {
      let hub = req.body.hubs;
      let result = await Localities.find({ locality_type: "hub", name: { $in: hub } });
      res.json({ data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async addSupervisorAttendance(req, res, next) {
    try {
      let hub_name = req.body.hub_name;
      let lat = req.body.lat;
      let long = req.body.long;
      let in_time = req.body.in_time;
      let out_time = req.body.out_time;
      let supervisor_id = req.body.supervisor_id;
      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;

      let attendance;

      let result = await Attendance.findOne({ date: date, supervisor_id: supervisor_id });
      if (result) {
        if (in_time && in_time != null) {
          attendance = await Attendance.findOneAndUpdate({ date: date, supervisor_id: supervisor_id }, { lat, long, in_time });
        }
        if (out_time && out_time != null) {
          attendance = await Attendance.findOneAndUpdate({ date: date, supervisor_id: supervisor_id }, { lat, long, out_time });
        }
        res.json({ data: { attendance } });
      } else {
        attendance = new Attendance({
          hub_name: hub_name,
          lat: lat,
          date: date,
          long: long,
          supervisor_id: supervisor_id,
          in_time: in_time,
          out_time: out_time,
        })

        attendance.save();
        res.json({ data: { attendance } });
      }

    } catch (error) {
      console.log(error);
    }
  },

  async addMaterial(req, res, next) {
    try {
      let name = req.body.name;

      let material = new Material({
        name: name
      })

      let result = await material.save();
      res.json({ data: { result } });
    } catch (error) {
      console.log(error);
    }
  },

  async getAllMaterial(req, res, next) {

    let count = await Material.countDocuments();
    let result = await Material.find();
    res.json({ count, result });
  },

  async addMaterialRequest(req, res, next) {
    try {
      let supervisor_id = req.body.supervisor_id;
      let data = req.body.data;
      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;

      let materialRequest = new Material_request({
        supervisor_id: supervisor_id,
        material_request: data,
        date: date,
      })
      let result = await materialRequest.save();
      res.json({ result });
    } catch (error) {
      console.log(error);
    }
  },

  async allPendingMaterial(req, res, next) {
    try {
      let id = req.body.supervisor_id;
      let status = req.body.status;
      let result;
      let count
      if (status) {
        count = await Material_request.countDocuments({ supervisor_id: id, status: { $eq: status } });
        result = await Material_request.find({ supervisor_id: id, status: { $eq: status } }).sort('-createdAt');
      } else {
        count = await Material_request.countDocuments({ supervisor_id: id });
        result = await Material_request.find({ supervisor_id: id }).sort('-createdAt');
      }
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, count, result });
    } catch (error) {
      console.log(error);
    }
  },

  async delviredMaterial(req, res, next) {
    try {
      let status = req.body.status;
      let id = req.body.id;
      const result = await Material_request.findOneAndUpdate({ _id: id }, { status });
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, result });
    } catch (error) {
      console.log(error);
    }
  },

  async allPendingMaterialRequest(req, res, next) {
    try {
      let status = req.body.status;
      const limit = parseInt(req.query.limit);
      const page = parseInt(req.query.page);
      const skip = (page - 1) * limit;
      console.log(status, page, limit, "lllll");
      let result;
      let count
      if (status) {
        count = await Material_request.countDocuments({ status: { $eq: status } });
        result = await Material_request.find({ status: { $eq: status } }).populate("supervisor_id").sort('-createdAt').skip(skip).limit(limit);
      } else {
        count = await Material_request.countDocuments();
        result = await Material_request.find().sort('-createdAt').populate("supervisor_id").sort('-createdAt').skip(skip).limit(limit);
      }
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, count, result });
    } catch (error) {
      console.log(error);
    }
  },

  async searchStatus(req, res, next) {
    try {
      let status = req.body.status;
      let result = await Material_request.find({ status: { $eq: status } }).populate("supervisor_id").sort('-createdAt');
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, result });
    } catch (error) {
      console.log(error);
    }
  },


  async addVideoImage(req, res, next) {
    try {

      let currentHour = new Date();
      currentHour.setHours(currentHour.getHours() + 5);
      currentHour.setMinutes(currentHour.getMinutes() + 30);
      currentHour = currentHour.getHours();

      let startTime = new Date();
      startTime.setHours(startTime.getHours() + 5);
      startTime.setMinutes(startTime.getMinutes() + 30);
      let endTime = new Date();
      endTime.setHours(endTime.getHours() + 5);
      endTime.setMinutes(endTime.getMinutes() + 30);

      if (currentHour < 12) {
        startTime.setUTCDate(startTime.getUTCDate() - 1);
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCHours(6, 30, 0, 0);
      } else {
        startTime.setUTCHours(6, 30, 0, 0);
        endTime.setUTCDate(endTime.getUTCDate() + 1);
        endTime.setUTCHours(6, 30, 0, 0);
      }


      let img = req.file;
      console.log(img, "image");
      let video_image = `${process.env.APP_URL}/uploads/${img.filename}`

      let id = req.body.id;
      let image_sent = true;
      const current = new Date();
      let date = `${current.getDate()}/${current.getMonth() + 1}/${current.getFullYear()}`;
      console.log(date, id, "id");

      const filter = {
        customerCars: id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      }

      const temp = await CleaningCheck.findOne({
        customerCars: id, createdAt: {
          $gte: startTime,
          $lt: endTime
        }
      });
      console.log(temp, "temp");
      const result = await CleaningCheck.findOneAndUpdate(filter, { video_image, image_sent });
      console.log(result, "result");
      res.json(result);

    } catch (error) {
      console.log(error);
      res.json(error);
    }
  },

  async supervisorSupport(req, res) {
    const locality = req.body.locality;
    let pageLimit = parseInt(req.query.pageLimit) || 20;
    let pageNumber = parseInt(req.query.pageNumber) || 1;

    const support = await CustomerAddress.aggregate([
      {
        $match: {
          $and: [
            {
              locality_name: { $in: locality }
            }
          ]
        }
      },
      {
        $lookup: {
          from: "supports",
          localField: "customer_id",
          foreignField: "customer_id",
          as: "supportdetails",
        }
      },
      {
        $lookup: {
          from: "customers",
          localField: "customer_id",
          foreignField: "_id",
          as: "customersdetail",
        }
      },
      {
        $match: {
          $and: [
            {
              "supportdetails.status": { $ne: "Resolved" }
            }
          ]
        }
      },
      {
        $unwind: {
          path: "$supportdetails",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $lookup: {
          from: "customercars",
          localField: "supportdetails.customer_car_id",
          foreignField: "_id",
          as: "carsdetail",
        }
      },
      {

        $sort: { "supportdetails.createdAt": -1 }

      },
      {
        $facet: {
          metadata: [
            { $count: "totalResults" },
            { $addFields: { page: pageNumber, limit: pageLimit } },
          ],
          result: [
            { $skip: (pageNumber - 1) * pageLimit },
            { $limit: pageLimit },
          ],
        },
      },
    ])


    res.json({ status: true, message: "found", data: { support: support } })
  },



  async countDataB2C(req, res, next) {

    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);

    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    currentHour = currentHour.getHours();
    if (currentHour < 12) {
      console.log("if")
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      console.log("else")
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }

    console.log(startTime, "timing", endTime);

    const localities = req.body.locality;
    try {
      let assignCleaner = await TodayCleaner.countDocuments({
        cleaner_status: { $eq: 'Assign' }, createdAt: {
          $gte: startTime,
          $lt: endTime
        }, locality_name: { $in: localities }
      });
      console.log(localities, "localities")
      let customerCars = await CustomerCars.find({ hub_name: localities });
      let totalCars = 0;
      let exterior = 0;
      let interior = 0;
      let vacuum = 0;
      let verifiedCars = 0;
      let totalHubCars = customerCars.length;
      for (let i = 0; i < customerCars.length; i++) {
        let id = customerCars[i]._id;
        let data = await CleaningCheck.findOne({
          customerCars: id, createdAt: {
            $gte: startTime,
            $lt: endTime
          }
        });
        console.log(data);
        if (data) {
          totalCars++;
          if (data.exterior) exterior++;
          if (data.interior) interior++;
          if (data.vacuum) vacuum++;
          if (data.verify) verifiedCars++;
        }
      }

      const DATA1 = [

        {

          title: 'today assigned cleaners',

          num: assignCleaner,

        },

        {

          title: 'total hubs cars',

          num: totalHubCars,

        },

        {

          title: 'Verified cars',

          num: verifiedCars,

        },

        {

          title: 'exterior',

          num: exterior,

        },

        {

          title: 'interior',

          num: interior,

        },

        {

          title: 'vacuum',

          num: vacuum,

        },

        {

          title: 'today assigned cars',

          num: totalCars,

        },

      ];


      res.json({ data: { assignCleaner, totalHubCars, totalCars, exterior, interior, vacuum, verifiedCars }, DATA1 })
    } catch (error) {
      console.log(error);
    }
  },

  async countDataB2BDashboard(req, res, next) {

    let currentHour = new Date();
    currentHour.setHours(currentHour.getHours() + 5);
    currentHour.setMinutes(currentHour.getMinutes() + 30);

    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);

    currentHour = currentHour.getHours();
    if (currentHour < 12) {
      console.log("if")
      startTime.setUTCDate(startTime.getUTCDate() - 1);
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCHours(6, 30, 0, 0);
    } else {
      console.log("else")
      startTime.setUTCHours(6, 30, 0, 0);
      endTime.setUTCDate(endTime.getUTCDate() + 1);
      endTime.setUTCHours(6, 30, 0, 0);
    }


    const locality = req.body.locality;
    let result = [];
    console.log(locality, "locality");
    try {

      for (let i = 0; i < locality.length; i++) {

        let localities = locality[i];


        let assignCleaner = await TodayCleaner.countDocuments({
          cleaner_status: { $eq: 'Assign' }, createdAt: {
            $gte: startTime,
            $lt: endTime
          }, locality_name: { $in: localities }
        });
        console.log(localities, "localities")
        let customerCars = await CustomerCars.find({ hub_name: localities });
        let totalCars = 0;
        let verifiedCars = 0;
        let todayAssignCars = 0;
        let totalHubCars = customerCars.length;
        for (let i = 0; i < totalHubCars; i++) {
          let id = customerCars[i]._id;
          let data = await CleaningCheck.findOne({
            customerCars: id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          });
          console.log(data);
          if (data) {
            totalCars++;
            if (data.verify) verifiedCars++;
            if (data.exterior && data.interior && data.vacuum) todayAssignCars++;
          }
        }

        let data = {
          assignCleaner, totalHubCars, totalCars, todayAssignCars, verifiedCars, localities
        }

        result.push(data);
      }



      res.json({ data: { result } })
    } catch (error) {
      console.log(error);
    }
  },

  async filterDateB2b(req, res, next) {

    let searchDate = req.body.date;
    console.log(searchDate, "searchdate")
    let startTime = new Date(searchDate);
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);
    let endTime = new Date(searchDate);
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);


    startTime.setUTCHours(6, 30, 0, 0);
    endTime.setUTCDate(endTime.getUTCDate() + 1);
    endTime.setUTCHours(6, 30, 0, 0);

    console.log(startTime, "startTime", endTime);

    const locality = req.body.locality;
    let result = [];
    console.log(locality, "locality");
    try {

      for (let i = 0; i < locality.length; i++) {

        let localities = locality[i];


        let assignCleaner = await TodayCleaner.countDocuments({
          cleaner_status: { $eq: 'Assign' }, createdAt: {
            $gte: startTime,
            $lt: endTime
          }, locality_name: { $in: localities }
        });
        console.log(localities, "localities")
        let customerCars = await CustomerCars.find({ hub_name: localities });
        let totalCars = 0;
        let verifiedCars = 0;
        let todayAssignCars = 0;
        let totalHubCars = customerCars.length;
        for (let i = 0; i < totalHubCars; i++) {
          let id = customerCars[i]._id;
          let data = await CleaningCheck.findOne({
            customerCars: id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          });
          console.log(data);
          if (data) {
            totalCars++;
            if (data.verify) verifiedCars++;
            if (data.exterior && data.interior && data.vacuum) todayAssignCars++;
          }
        }

        let data = {
          assignCleaner, totalHubCars, totalCars, todayAssignCars, verifiedCars, localities
        }

        result.push(data);
      }



      res.json({ data: { result } })
    } catch (error) {
      console.log(error);
    }
  },



  // async ResolvedSupportNotification(req, res, next) {
  //   try {
  //     let { name, contact, deviceToken } = req.body;
  //       let demo = new freeDemo({
  //         name: name,
  //         contact: contact,
  //         locality_id: locality_id,
  //         other_locality:other_locality,
  //         deviceToken:deviceToken
  //       });
  //       const result = await demo.save();
  //       // console.log("result_id: "+result._id)
  //       const data = [];
  //       data["userId"] = result._id;
  //       data["type"] = null;
  //       data["title"] = "WELCOME TO GIGIE";
  //       data["message"] = "Greetings and Welcome to GIGIE, your daily doorstep car cleaning and care partner. Your Free Demo Service Booked successfully for more, register for our services and LIVE the GIGIE experience.";
  //       data["order_id"] = null
  //       data['deviceToken'] = result.deviceToken
  //       NotificationController.sendNotification(data);
  //       return res.json({
  //         status: true,
  //         message: "New Data Add Successfully",
  //         data: result,
  //       });

  //   } catch (err) {
  //     console.log(err);
  //   }
  // },




  async dataB2BDashboard(req, res, next) {

    let { startTime, endTime } = await getAlluserController.getTiming();


    const locality = req.body.locality;
    let result = [];
    console.log(locality, "locality");
    try {

      for (let i = 0; i < locality.length; i++) {

        let localities = locality[i];


        let assignCleaner = await TodayCleaner.countDocuments({
          cleaner_status: { $eq: 'Assign' }, createdAt: {
            $gte: startTime,
            $lt: endTime
          }, locality_name: { $in: localities }
        });
        console.log(localities, "localities")
        let customerCars = await CustomerCars.find({ hub_name: localities });
        let totalCars = 0;
        let verifiedCars = 0;
        let todayAssignCars = 0;
        let totalHubCars = customerCars.length;
        for (let i = 0; i < totalHubCars; i++) {
          let id = customerCars[i]._id;
          let data = await CleaningCheck.findOne({
            customerCars: id, createdAt: {
              $gte: startTime,
              $lt: endTime
            }
          });
          console.log(data);
          if (data) {
            totalCars++;
            if (data.verify) verifiedCars++;
            if (data.exterior && data.interior && data.vacuum) todayAssignCars++;
          }
        }

        let data = {
          assignCleaner, totalHubCars, totalCars, todayAssignCars, verifiedCars, localities
        }

        result.push(data);
      }



      res.json({ data: { result } })
    } catch (error) {
      console.log(error);
    }
  },




  async testingDates(req, res, next) {



    let startTime = new Date();
    startTime.setHours(startTime.getHours() + 5);
    startTime.setMinutes(startTime.getMinutes() + 30);

    const date = new Date(startTime);

    startTime = `${date.getUTCFullYear()}-${(date.getUTCMonth() + 1).toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}`;


    let endTime = new Date();
    endTime.setHours(endTime.getHours() + 5);
    endTime.setMinutes(endTime.getMinutes() + 30);


    console.log("Today's date:", startTime);

    let subscriptionDuration = 30;

    let expiry = new Date(endTime.setUTCDate(endTime.getUTCDate() + subscriptionDuration))
    expiry = `${expiry.getUTCFullYear()}-${(expiry.getUTCMonth() + 1).toString().padStart(2, '0')}-${expiry.getUTCDate().toString().padStart(2, '0')}`;


    res.json({ date: { startTime, expiry } })

  },

  

  async getUploadURL( path, contentType) {
    const s3 = new AWS.S3();
    let putURL = await s3.getSignedUrlPromise('putObject', {
      Bucket: 'gigiebucket',
      Key: path,
      Expires: 120,
      ContentType: contentType
    })
  
    return putURL
  },


  async preAssignedUrl(req, res) {
    let url = await getAlluserController.getUploadURL( req.body.path, req.body.content_type)
    res.send({ put_url: url })
  },

  // async preAssignedUrl(req, res, next) {
  //   const s3 = new AWS.S3();
  //   const path = req.body.path;

  //   const params = {
  //     Bucket: 'gigiebucket',
  //     Key: path,
  //     Expires: 120, // Expiration time in seconds
  //   };

  //   s3.getSignedUrlPromise('putObject', params, (err, url) => {
  //     if (err) {
  //       res.status(500).json({error: 'Error creating presigned URL'});
  //     } else {
  //       res.status(200).json({url});
  //     }
  //   });

  // },







};

module.exports = getAlluserController;