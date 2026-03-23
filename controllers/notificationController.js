const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");
const config = require("../config");    
const FCM = require('fcm-node');
const webPush = require('web-push');
const admin = require("firebase-admin");
const serviceAccount = require("../service-account.json");
const moment = require('moment');
const schedule = require('node-schedule');
const mongoose = require("mongoose");
const Notification = require("../models/notification");
const User = models.User;
const Subscription = models.Subscription;
const Orders = models.Orders;
const nodemailer = require('nodemailer');
const smtpTransport = require('nodemailer-smtp-transport');
const MAIL_ID = config.MAIL_ID;
const MAIL_PASSWORD = config.MAIL_PASSWORD;
const path = require('path');
const Attendance = require("../models/staff_attendance_model");
const { database } = require("firebase-admin");
const logger = require("../logger");
const CleaningCheck = require("../models/daily_cleaning_check");

// const publicVapidKey = process.env.PUBLIC_VAPID_KEY;
// const privateVapidKey = process.env.PRIVATE_VAPID_KEY;

// webPush.setVapidDetails('mailto:testing672000@gmail.com', publicVapidKey, privateVapidKey);


// Empty Attendance database
// let ruleAttend = new schedule.RecurrenceRule();
// // your timezone
// ruleAttend.tz = 'Asia/Calcutta';
// // runs at everyday morning 7:00:00 am
// ruleAttend.second = 0;
// ruleAttend.minute = 0;
// ruleAttend.hour = 7;

// var mail = schedule.scheduleJob( ruleAttend, async function(){
//   await Attendance.deleteMany();
//   await CleaningCheck.deleteMany();
  
// });

let ruleRenew = new schedule.RecurrenceRule();
// your timezone
ruleRenew.tz = 'Asia/Calcutta';
// runs at everyday morning 7:00:00 am
ruleRenew.second = 0;
ruleRenew.minute = 0;
ruleRenew.hour = 7;
// console.log("ruleRenew: ", ruleRenew);
// check everyday morning 7 am  '* 7 * * *' and '@hourly'
var renew = schedule.scheduleJob(ruleRenew, async function(){
  console.log("shecduling job");
  var currentDate = new Date();
  var beforeExpiry =  new Date(new Date().setDate(new Date().getDate() + 5));
  beforeExpiry = new Date(new Date(beforeExpiry).toISOString());
  const query = {
    $and : [
      {$expr: {$eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"]}},
      {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
      {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(beforeExpiry).setHours(23, 59, 59))]}}
    ]
  };
  let subscription = await Subscription.find(query).populate('user_id');
 if(subscription){
    // console.log("subscription");
    subscription.map( async(sub) => {
      let dueDates = sub.date;
      // console.log("due: ", dueDates);
        let endDue = dueDates.slice(-1)[0].end_date;
        currentDate = moment(currentDate).format("YYYY-MM-DD");
        endDue = moment(endDue).format("YYYY-MM-DD");
        // console.log('endDue: ', endDue, 'curr: ', currentDate);
        var days = moment(endDue).diff(moment(currentDate), 'days');
        // console.log('dayss: ', days);
      let customerId = sub.user_id;
      const user_details = await User.findOne({_id:customerId.user_id});
      // console.log('fcm: ', user_details.fcm_token);
      if(user_details.fcm_token != undefined){
        const data = [];
        data["userId"] = customerId.user_id;
        data["type"] = config.RENEW_SUBSCRIPTION;
        data["title"] = "RENEW SUBSCRIPTION";
        if(days===0){
          // console.log('if dayss: ', days, "subId: ", sub._id, "username:", customerId.name);
          data["message"] = `Your subscription is about to expire! Today please renew your subscription for more experience.`;
        }else if(days === 1){
          // console.log('else if dayss: ', days, "subId: ", sub._id, "username:", customerId.name);
          data["message"] = `Your subscription is about to expire! Tomorrow please renew your subscription for more experience.`;
        }else{
          // console.log('else dayss: ', days, "subId: ", sub._id, "username:", customerId.name);
          data["message"] = `Your subscription is about to expire! within ${days} days.`;
        }
        data["order_id"] = sub._id;
        // console.log("data: ", data);
        NotificationController.sendNotification(data);
      }
    })
 }
//  renew.cancel(); 
});

let ruleExpire = new schedule.RecurrenceRule();
ruleExpire.tz = 'Asia/Calcutta';
ruleExpire.second = 0;
ruleExpire.minute = 30;
ruleExpire.hour = 7;

// console.log("ruleExpire: ", ruleExpire);
//check everyday morning at 7 am
var expiry = schedule.scheduleJob(ruleExpire, async function(){
  console.log("expire run date*********", new Date());
  let currentDate = new Date();
  let yesterday = new Date(new Date().setDate(new Date().getDate() -1));
  yesterday =new Date(new Date(yesterday).toISOString());
  // console.log("yesterday: ", yesterday);
  var uptoThreeDueDate = new Date(new Date().setDate(new Date().getDate() - 3));
  let dueDate = new Date(new Date(uptoThreeDueDate).toISOString());
    // console.log("dueDate: ", dueDate);
    const query = {
      $and : [
        {$expr: {$eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"]}},
        {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(00, 00, 00))]}},
        {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(yesterday).setHours(23, 59, 59))]}}
      ]
    };
    let subscription = await Subscription.find(query).populate('user_id');
    // console.log("subscription", subscription);
   if(subscription.length>0){
    console.log("subscription");
      subscription.map( async(sub) => {
        let dueDates = sub.date;
        let endDue = dueDates.slice(-1)[0].end_date;
        currentDate = moment(currentDate).format("YYYY-MM-DD");
        endDue = moment(endDue).format("YYYY-MM-DD");
        // console.log('endDue: ', endDue, 'curr: ', currentDate);
        var days = moment(endDue).diff(moment(currentDate), 'days');
        // console.log('dayss: ', days);
        let customerId = sub.user_id;
        const user_details = await User.findOne({_id:customerId.user_id});
        // console.log('fcm: ', user_details.fcm_token);
        if(user_details.fcm_token){
          const data = [];
          data["userId"] = customerId.user_id;
          data["type"] = config.SUBSCRIPTION_EXPIRY;
          data["title"] = "SUBSCRIPTION EXPIRED";
          if(days === -1){
            data["message"] = `Your subscription has expired! yesterday, Please renew your subscription.`;
          }else if(days === -2){
            data["message"] = `Your subscription has expired! two days ago, Please renew your subscription.`;
          }else if(days === -3){
            data["message"] = `Your subscription has expired! three days ago, Please renew your subscription.`;
          }
          // data["message"] = `Your subscription is expired !!!  ${days} days `;
          data["order_id"] = null;
          // console.log("data: ", data);
          NotificationController.sendNotification(data);
        }
      })
  }
  // expiry.cancel();   // it will cancel schedule job execute
});

// const job = schedule.scheduleJob({hour: 14, minute: 30, dayOfWeek: 0}, function(){
//   console.log('Time for tea!');
// });

let ruleFeedBack = new schedule.RecurrenceRule();
ruleFeedBack.tz = 'Asia/Calcutta';
ruleFeedBack.dayOfWeek = 1;
ruleFeedBack.second = 0;
ruleFeedBack.minute = 0;
ruleFeedBack.hour = 7;
// every monday morning at 7 a.m  '00 00 7 * * 1' and for test every min '* * * * *'
var feedback = schedule.scheduleJob(ruleFeedBack, async function(){
  // console.log('Your scheduleJob!');
    let subscription = await Subscription.find({}).populate('user_id');
    subscription.map( async(sub) => {
      var createdAt = moment(sub.createdAt);
      var currentDate = moment(new Date());
      var weekDays = currentDate.diff(createdAt, 'weeks');
      let customerId = sub.user_id;
      const user_details = await User.findOne({_id:customerId.user_id});
      console.log('fcm: ', user_details.fcm_token);
      if(user_details.fcm_token){
        if(weekDays>=7){
          // let user = await User.find({_id : userId.user_id})
          // let usersId = user[0]._id;
          const data = [];
          data["userId"] = customerId.user_id;
          data["type"] = config.FEEDBACK_FORM;
          data["title"] = "FEEDBACK FORM";
          data["message"] = "It means a lot, Please provide your valuable feedback, It really help us in improving our services. Thank you. Gigie, cleaning and care.";
          data["order_id"] = null;
          NotificationController.sendNotification(data);
        }
      }
    })
    // feedback.cancel()
});

// const job = schedule.scheduleJob('*/1 * * * *', function(){
//   console.log('Scheduling Started............');
// })


let ruleB2Bvideo_image = new schedule.RecurrenceRule();
ruleB2Bvideo_image.tz = 'Asia/Calcutta';
ruleB2Bvideo_image.second = 0;
ruleB2Bvideo_image.minute = 0;
ruleB2Bvideo_image.hour = 0;

// check everyday morning 7 am  '* 7 * * *' and '@hourly'

var B2Bvideo_image  = schedule.scheduleJob('0 7 * * *', async function(){

  console.log("hhhhhh");
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 10);

  let date = `${sevenDaysAgo.getDate()}/${sevenDaysAgo.getMonth() + 1}/${sevenDaysAgo.getFullYear()}`;
  console.log(date)
  const result = await CleaningCheck.find({createdAt: {
    $lt: sevenDaysAgo
  }, });
  console.log(result.length)
  if (result) {
    for (let i = 0; i < result.length; i++) {
      if (result && result[i].video_image) {
        const url = result[i].video_image;
        const uploadPath = '/uploads/';
        console.log(uploadPath,"Uploadpath");

        const startIndex = url.indexOf(uploadPath) + uploadPath.length;
        const slicedUrl = url.slice(startIndex);
        const filePath = `resources/video_image/${slicedUrl}`
        deleteFile(filePath);
        function deleteFile(filePath) {
          fs.unlink(filePath, (error) => {
            if (error) {
              console.error(`Error deleting file: ${error}`);
            } else {
              console.log(`File deleted successfully: ${filePath}`);
            }
          });
        }
        const video_image = null;
        await CleaningCheck.findOneAndUpdate({_id : result[i]._id}, video_image);
      }
    }
  }
});

// let ruleInteriorCar = new schedule.RecurrenceRule();
// ruleInteriorCar.tz = 'Asia/Calcutta';
// ruleInteriorCar.date = 15,25;
// ruleInteriorCar.second = 0;
// ruleInteriorCar.minute = 30;
// ruleInteriorCar.hour = 7;
// interior car cleaning notification daily on 15th and 25th of every month 7:30a.m '00 00 7 15,25 * *'
// var interiorCarCleaning = schedule.scheduleJob(ruleInteriorCar, async function(){
//   // console.log('Your scheduleJob!');
//     let currentDate = new Date();
//     // console.log(currentDate);
//     let subscription = await Subscription.find({"date.end_date": {$lte: currentDate}}).populate('user_id');
//     subscription.map((sub) => {
//       let customerId = sub.user_id;
//       const user_details = await User.findOne({_id:customerId.user_id});
//       // console.log('fcm: ', user_details.fcm_token); 
//       if(user_details.fcm_token){
//         const data = [];
//         data["userId"] = customerId.user_id;
//         data["type"] = config.INTERIOR_CAR_CLEANING_FORM;
//         data["title"] = "INTERIOR CAR CLEANING";
//         data["message"] = "Greetings and Welcome to GIGIE, your interior car cleaning has been done.";
//         data["order_id"] = null;
//         NotificationController.sendNotification(data);
//       } 
//     })
//     // interiorCarCleaning.cancel()
// });


// let ruleCarCleaning = new schedule.RecurrenceRule();
// ruleCarCleaning.tz = 'Asia/Calcutta';
// ruleCarCleaning.date = 10;
// ruleCarCleaning.second = 0;
// ruleCarCleaning.minute = 30;
// ruleCarCleaning.hour = 7;
// car cleaning notification daily on 10th of every month at 7:30 a.m '00 00 7 10 * *'
// var carCleaning = schedule.scheduleJob(ruleCarCleaning, async function(){
//   // console.log('Your scheduleJob!');
//   let currentDate = new Date();
//   // console.log(currentDate);
//   let subscription = await Subscription.find({"date.end_date": {$lte: currentDate}}).populate('user_id');
//   subscription.map((sub) => {
//       let customerId = sub.user_id;
//       const user_details = await User.findOne({_id:customerId.user_id});
//       // console.log('fcm: ', user_details.fcm_token); 
//       if(user_details.fcm_token){
//         const data = [];
//         data["userId"] = customerId.user_id;
//         data["type"] = config.CAR_CLEANING;
//         data["title"] = "CAR CLEANING";
//         data["message"] = "Greetings and Welcome to GIGIE, your car cleaning has been done.";
//         data["order_id"] = null;
//         NotificationController.sendNotification(data);
//       } 
//   })
//     // carCleaning.cancel();
// });



const NotificationController = {

  async sendNotification(data) {
    // console.log(data)
    try{
        const notifications =  new Notification({
          title: data.title,
          type: data.type,
          user_id: data.userId,
          order_id:data.order_id,
          message: data.message,
        });
        notification_details =  await notifications.save();
        if(notification_details){
          data['_id']=notification_details._id;
          // console.log("not_id: "+notification_details._id)
          this.sendPushNotification(data);
        }
    }catch(err){
        console.log(err)
    }

  },
  async sendPushNotification(data) {
    console.log("userid: " + data.userId)
    const updateStatuss= await User.findOne({_id:data.userId})
    if(updateStatuss){
      // console.log("updateStatuss : "+ updateStatuss )
      const deviceToken = "ci8daJJlQyC9mUreJ9pb4N:APA91bEES1r6RSVcLfsHplNZ93Tjtd9d4HJvbG9_jL4T-pFPN4mVkEd7yqFRQj7X9WJdqZ7Z-WcOMmr0qiHukD08WpmzszWXEsh6yaBwl_O4JUN40dgSJxJAJo6Wt5HwJvhOsPI4QgBb";
      var serverKey = "AAAAUmGDNwI:APA91bFERaE_hZ26kFA5XIOfsdK9bfAmA5ACSM_F7QdocFSHjp-HnS89gjp7ESeosf7VDYyw26qR-JTy6N3xigrLUKgjGeUwpUuC19HOxo1tlJlneAXL2cemTbKFyx9jhNU8NCP15xh8";
      // var serverKey = "BNc45IMiKwGiSNxqtkNDBuaQuDFXIJx7fAylSb5kD9UbXt4Tlio-9aciCWZY8Eho6t1vhbODin8Hzsld3hoPloo";
      var fcm = new FCM(serverKey);
      var fcm_token ="e-MGFDrdy2iX8v5dDoHYWe:APA91bGLOgqJXPDLiUYY5Csij3TtmRcAP7vDv3qN2u1cchIVDEkUzMgvj3OjIzlHzFjMoK68qk5sHpk-BNO6fd2SxJ6VOFfqFK3b70FAK0YNDOZ1fu1On-Jow81yfhX_WuBq4kkBMSzR";
      // var fcm_token = "eFo90B5hTymLWFjFxIZ9l2:APA91bFulmGw3ldM8d75GUvuNvsZLjeTzM6LVdVuYjDHl7t8DmnHpnLd8pJDMV_mBVM0emRu0Ix7D2YcgYhs2u-nHuVQfrronKNoFBLLIr7wQXpm8w2lcEiRAuUg0jAflMs_fWkWiChz";
      var message = {
        to: updateStatuss.fcm_token,
        // to: fcm_token,
        notification: {
          title: data.title,
          body:data.message
        },
        data : {
          payment_status: data.payment_status
        }
      };
      fcm.send(message,  async function(err, response) {
        if (err) {
          console.log("Something has gone wrong!"+err);
        } else {
          console.log('message : ', message);
          const filter ={"_id":data._id};
              const update ={"status":"sent"};
            // showToast("Successfully sent with response");
             const updateStatus= await Notification.findOneAndUpdate(filter,update)
            console.log("Successfully sent with response: ", response);
            logger.info(`Notification sent ${JSON.stringify(response)}`);
        }
      });
    }else if(data.deviceToken){
      // for non-login user notification
      console.log("deviceToken : " + data.deviceToken)
      const deviceToken = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
      var serverKey = "AAAAUmGDNwI:APA91bFERaE_hZ26kFA5XIOfsdK9bfAmA5ACSM_F7QdocFSHjp-HnS89gjp7ESeosf7VDYyw26qR-JTy6N3xigrLUKgjGeUwpUuC19HOxo1tlJlneAXL2cemTbKFyx9jhNU8NCP15xh8";
      var fcm = new FCM(serverKey);
      var message = {
        to: data.deviceToken,
        notification: {
          title: data.title,
          body:data.message,
        },
      };
      fcm.send(message,  async function(err, response) {
        if (err) {
          console.log("Something has gone wrong!"+err);
        } else {
          console.log("Successfully sent with response: ", response);
          logger.info(`Notification sent ${JSON.stringify(response)}`);
        }
      });
    }
  },

  async sendWebPushNotification(web) {
    console.log("userid: ************" , web)
    console.log("&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&");
    const userRegToken= await User.find({role: "Admin"});
    console.log("*****************************************");
    let regTokenArray = [];
    userRegToken.map((r)=>{
      // console.log(r.reg_token);
      if(r.reg_token){
        regTokenArray.push(r.reg_token);
      }
      
    });
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    //   databaseURL: "<your database URL here>"
    });
    
    // var regToken = userRegToken.reg_token;
    
    var payload = {
        notification: {
          title: web.title,
          body: web.body
        }
    };
      
    var options = {
        priority: "high",
        timeToLive: 60 * 60 *24
      };
    console.log(regTokenArray,"regtokenarray");
    admin.messaging().sendToDevice(regTokenArray, payload, options)
    .then(function(response) {
      console.log("Successfully sent message:", response);
      logger.info(`Web Push Notification sent ${JSON.stringify(response)}`);
    })
    .catch(function(error) {
      console.log("Error sending message:", error);
    });
    
  },
  async getNotificationByUser(req, res, next) { 
    const userId = req.params.id;
    // console.log(userId)
    try {
      let currentDate = new Date();
      let pastThreeDays = new Date(new Date().setDate(new Date().getDate() -3));
      pastThreeDays =new Date(new Date(pastThreeDays).toISOString());
      console.log("pastThreeDays: ", pastThreeDays);
      const query = {
        $and: [
          {'user_id' : userId},
          {
            createdDate: {
              $gte: new Date(new Date(pastThreeDays).setHours(00, 00, 00)),
              $lte: new Date(new Date(currentDate).setHours(23, 59, 59))
            },
          }
        ]
      }
      // const myNotifications = await Notification.find({'user_id': userId});
      const myNotifications = await Notification.find(query);
      if (!myNotifications) {
        return next(CustomErrorHandler.notFound());
      }

      res.json({ status: true, message: "", data: { "Notificatons":myNotifications } });
    } catch (err) {
      return next(err);
    }
  },

 
  async sendMail(emailData){
    try{
      var transporter = nodemailer.createTransport({
        host: 'smtp.zoho.in',
        port: 465,
        ssl: false,
        tls: true,
        auth: {
          user:'info@gigie.in',
          pass: 'Gigie@13',
        }
      });

      if(emailData?.check == "Custom"){
        var mailOptions = {
          from: 'info@gigie.in',
          // to: 'info@gigie.in, sharmanmol04@gmail.com, testing672000@gmail.com, nikhilkumar.230816@gmail.com',
          to: 'nikhilkumar.230816@gmail.com, alka.lko93@gmail.com',
          subject: emailData.title,
          html: `<h3>${emailData.title}</h3><p>${emailData.message}</p>
                 <h3 style="color:'blue';">Customer Details:</h3>
                 <ul>
                    <li>Customer Name: ${emailData.customerName}</li>
                    <li>Customer Contact: ${emailData.customerContact}</li>
                    <li>Customer Email: ${emailData.customerEmail}</li>
                    <li>Order Id: ${emailData.order_id}</li>
                    <li>Order Type: ${emailData.order_type}</li>
                    <li>Order Amout: ${emailData.order_amount}</li>
                    <li>Payment Status: ${emailData.payment_status}</li>
                 </ul>`
        };
      }  else if(emailData.order_amount != undefined || emailData.order_id != undefined){
        var mailOptions = {
          from: 'info@gigie.in',
          // to: 'info@gigie.in, sharmanmol04@gmail.com, testing672000@gmail.com, nikhilkumar.230816@gmail.com',
          to: 'nikhilkumar.230816@gmail.com, alka.lko93@gmail.com',
          subject: emailData.title,
          html: `<h3>${emailData.title}</h3><p>${emailData.message}</p>
                 <h3>Customer Details And Order Details:</h3>
                 <ul>
                    <li>Customer Name: ${emailData.customerName}</li>
                    <li>Customer Contact: ${emailData.customerContact}</li>
                    <li>Customer Email: ${emailData.customerEmail}</li>
                    <li>Order Id: ${emailData.order_id}</li>
                    <li>Order Type: ${emailData.order_type}</li>
                    <li>Order Amout: ${emailData.order_amount}</li>
                    <li>Payment Status: ${emailData.payment_status}</li>
                    <li>Gst Percentage: ${emailData.gst_percentage}</li>
                    <li>Gst Value: ${emailData.gst_value}</li>
                 </ul>`,

          attachments: [
            {
                filename: `${emailData.filename}`, 
                path: path.join(__dirname,'..', `${emailData.filepath}`), 
                contentType: 'application/pdf'
            }
          ]
        };
      }else if(emailData.complaintProblem != undefined || emailData.complaintComment != undefined){
        var mailOptions = {
          from: 'info@gigie.in',
          // to: 'info@gigie.in, sharmanmol04@gmail.com, testing672000@gmail.com, nikhilkumar.230816@gmail.com',
          to: 'nikhilkumar.230816@gmail.com, alka.lko93@gmail.com',
          subject: emailData.title,
          // text: emailData.message,
          html: `<h3>${emailData.title}</h3><p>${emailData.message}</p>
                 <p>Society/locality Name : ${emailData.localityName}</p>
                 <h3 style="color:'blue';">Customer Details:</h3>
                 <ul>
                    <li>Customer Name: ${emailData.customerName}</li>
                    <li>Customer Contact: ${emailData.customerContact}</li>
                    <li>Customer Email: ${emailData.customerEmail}</li>
                    <li>localityName : ${emailData.localityName}</li>
                 </ul>
                 <h3 style="color:'blue';">Complaint Details:</h3>
                 <ul>
                    <li>Complaint Status: ${emailData.complaintStatus}</li>
                    <li>Complaint Problem: ${emailData.complaintProblem}</li>
                    <li>Complaint Comment: ${emailData.complaintComment}</li>
                 </ul>`,
             

        };
      }else{
        var mailOptions = {
          from: 'info@gigie.in',
          // to: 'info@gigie.in, sharmanmol04@gmail.com, testing672000@gmail.com, nikhilkumar.230816@gmail.com',
          to: 'nikhilkumar.230816@gmail.com, alka.lko93@gmail.com',
          subject: emailData.title,
          html: `<h3>${emailData.title}</h3><p>${emailData.message}</p>
                 <h3 style="color:'blue';">Customer Details:</h3>
                 <ul>
                    <li>Customer Name: ${emailData.customerName}</li>
                    <li>Customer Contact: ${emailData.customerContact}</li>
                 </ul>`
        };
      }
 
      
      transporter.sendMail(mailOptions, function(error, info){
        if (error) {
          console.log(error);
        } else {
          console.log("message : ", mailOptions);
          console.log('Email sent: ' + info.response);
          logger.info(`Email sent name ${emailData.customerName} response ${JSON.stringify(info.response)}`);
        }
      });
    }catch(err){
      console.log(err);
      // return next(err);
    }
  },

  async sendMailToCompany(emailData){
    try{
      var transporter = nodemailer.createTransport({
        // service: 'gmail',
        host: 'smtp.zoho.in',
        port: 465,
        ssl: false,
        tls: true,
        auth: {
          user:'info@gigie.in',
          pass: 'Gigie@13',
        }
      });
      
      if(emailData.customerName){
        var mailOptions = {
          from: 'info@gigie.in',
          to: `info@gigie.in, testing672000@gmail.com,sharmanmol04@gmail.com, ${emailData.companyEmail}`,
          subject: emailData.title,
          html: `<h3>${emailData.message}</h3>
                 <h3 style="color:'blue';">Customer Details:</h3>
                 <ul>
                    <li>Name: ${emailData.customerName}</li>
                    <li>Phone: ${emailData.customerContact}</li>
                    <li>Email: ${emailData.customerEmail}</li>
                    <li>Address: ${emailData.customerAddress}</li>
                    <li>Locality: ${emailData.customerLocality}</li>
                    <li>Car Model Name: ${emailData.carModel}</li>
                    <li>Car Registration Number: ${emailData.carModel}</li>
                 </ul>`
        };
      }else{
        var mailOptions = {
          from: 'info@gigie.in',
          to: `info@gigie.in, testing672000@gmail.com,sharmanmol04@gmail.com`,
          subject: emailData.title,
          text: emailData.message
        };
      }
 
      
      transporter.sendMail(mailOptions, function(error, info){
        if (error) {
          console.log(error);
        } else {
          console.log("message : ", mailOptions);
          console.log('Email sent: ' + info.response);
        }
      });
    }catch(err){
      console.log(err);
      // return next(err);
    }
  },

};


module.exports = NotificationController;

