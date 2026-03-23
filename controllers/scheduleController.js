const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");    
var FCM = require('fcm-node');
const schedule = require('node-schedule');
const mongoose = require("mongoose");
const Notification = require("../models/notification");
const User = models.User;
const NotificationController =require("./notificationController");
const { searchCustomerByContact } = require("./customerController");

// // every 2sec 
// var job = schedule.scheduleJob('*/2 * * * * *', function(){
//     console.log('Your scheduleJob!');
//     // NotificationController.sendNotification(data);
//     job.cancel()
// });

// every monday morning
var job = schedule.scheduleJob('*/2 * * * * *',function(){
  console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "FEEDBACK FORM";
    data["message"] = "its means a lot if you provide your valuable feedback to us so that we could improve the app in the future , Thank you .";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        job.cancel()
});

// interior car cleaning notification daily on 15th and 25th of every month 7a.m
var interiorCarCleaning = schedule.scheduleJob('*/2 * * * * *', function(){
  console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "INTERIOR CAR CLEANING";
    data["message"] = "Greetings and Welcome to GIGIE, your interior car cleaning has been done.";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        interiorCarCleaning.cancel()
});

// car cleaning notification daily on 10th of every month
var carCleaning = schedule.scheduleJob('*/2 * * * * *', function(){
  console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "CAR CLEANING";
    data["message"] = "Greetings and Welcome to GIGIE, your car cleaning has been done.";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        carCleaning.cancel()
});
const scheduleController = {

  async feedBackNotification(){
    console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "FEEDBACK FORM";
    data["message"] = "its means a lot if you provide your valuable feedback to us so that we could improve the app in the future , Thank you .";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        job.cancel()
  },
  async interiorCarCleaningNotification(){
    console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "INTERIOR CAR CLEANING";
    data["message"] = "Greetings and Welcome to GIGIE, your interior car cleaning has been done.";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        interiorCarCleaning.cancel()
  },
  async carCleaningNotification(){
    console.log('Your scheduleJob!');
    const data = [];
    data["userId"] = "627e273642b67e5ec9e6411b";
    data["type"] = null;
    data["title"] = "CAR CLEANING";
    data["message"] = "Greetings and Welcome to GIGIE, your car cleaning has been done.";
    data["order_id"] = null;
    data['deviceToken'] = "f83_iSdgRkqQHWxpTWyUP3:APA91bHyqPb2oFpnRszIsJyDMB-YvoiPnaG0ZvM4Obqg18M1llt6L1uhTzbXWH6xROIbb-MjidTfXnROtMegAMaTTPGKAEd6UYPXzH5fmq53Lq0tPcUqE-gvg0M036-bQgrUKVannWlw";
        NotificationController.sendNotification(data);
        carCleaning.cancel()
  },
  async searchCustomerByContact(req, res, next) {
    let val = req.query.contact;
    Customer.find({
      contact: val,
      status: "Active",
      role: { $eq: "customer" },
    }).exec((err, customer) => {
      if (err) {
        res.json({
          status: true,
          message: "Invalid Data",
          data: [],
        });
      } else {
        if (customer.length > 0) {
          res.json({
            status: true,
            message: "customer found",
            data: customer,
          });
        } 
        else {
          Customer.aggregate(
            [
              { $addFields: { number: { $toString: "$contact" } } },
              {
                $match: {
                  number: new RegExp(val, "i"),
                  status: "Active",
                  role: { $eq: "customer" },
                },
              },
            ],
            function (err, customers) {
              if (err) {
                res.json({
                  status: true,
                  message: "Invaild data",
                  data: [],
                });
              } else {
                if(customers.length>0){
                  res.json({
                    status: true,
                    message: "customer found",
                    data: customers,
                  });
                }
                else{
                  res.json({
                    status: true,
                    message: "No customer found",
                    data: customers,
                  });
                }
              }
            }
          );
        }
      }
    });
  },
  async searchCleanerByContact(req, res, next) {
    let val = req.params.contact;
    User.find({
      contact: val,
      status: "Active",
      role: { $eq: "Cleaner" },
    }).exec((err, customer) => {
      if (err) {
        res.json({
          status: true,
          message: "Invalid Data",
          data: [],
        });
      } else {
        if (customer.length > 0) {
          res.json({
            status: true,
            message: "Cleaner found",
            data: customer,
          });
        } 
        else {
          User.aggregate(
            [
              { $addFields: { number: { $toString: "$contact" } } },
              {
                $match: {
                  number: new RegExp(val, "i"),
                  status: "Active",
                  role: { $eq: "customer" },
                },
              },
            ],
            function (err, customers) {
              if (err) {
                res.json({
                  status: true,
                  message: "Invaild data",
                  data: [],
                });
              } else {
                if(customers.length>0){
                  res.json({
                    status: true,
                    message: "Cleaner found",
                    data: customers,
                  });
                }
                else{
                  res.json({
                    status: true,
                    message: "No Cleaner found",
                    data: customers,
                  });
                }
              }
            }
          );
        }
      }
    });
  },
   // old api needs to improve
  // async searchUsersByName(req, res, next) {
  //   let val = req.query.name;
  //   User.find({
  //     name: { $regex: new RegExp(val, "i") },
  //   }).exec((err, user) => {
  //     if (err) {
  //       res.json({
  //         status: true,
  //         message: "Invalid data",
  //         data: [],
  //       });
  //     } else {
  //       if (user.length > 0) {
  //         res.json({
  //           status: true,
  //           message: "customer found",
  //           data: user,
  //         });
  //       } else {
  //         User.aggregate(
  //           [
  //             { $addFields: { number: { $toString: "$contact" } } },
  //             {
  //               $match: {
  //                 number: new RegExp(val, "i")
  //               },
  //             },
  //           ],
  //           function (err, users) {
  //             if (err) {
  //               res.json({
  //                 status: true,
  //                 message: err,
  //                 data: err,
  //               });
  //             } else {
  //               if(users.length>0){
  //                 res.json({
  //                   status: true,
  //                   message: "user found",
  //                   data: users,
  //                 });
  //               }
  //               else{
  //                 res.json({
  //                   status: true,
  //                   message: "No User Found",
  //                   data: users,
  //                 });
  //               }
  //             }
  //           }
  //         );
  //       }
  //     }
  //   });
  // },
  async getNewAllDueSubscriptions(req, res, next) {
    // Test API : Not in use of Admin and APP
    console.log('function | Get New All Due Subscription');
    try {
      const allSubscription = await Subscription.find();
      // console.log("Total Subscription:",allSubscription.length);
      allSubscription.forEach(async function(data){
        console.log("Inside For Each One:");
        let subscriptionId = data._id;
        var sub = [];
        var subscriptionDate=data.date;
        // console.log("Subscription Date Count:",subscriptionDate.length);
        if(subscriptionDate=== null){
          console.log("matched")
          // let startDate = "2022-08-18T00:00:00.000Z"
          sub.push(
            {
              "payment_status": "Pending",
              "_id": "62d541c2746a1203813b75fa",
              "quantity": 1,
              "unit_price": 2200,
              "discount_per": 0,
              "tax_percent": 0,
              "total_amount": 2200,
              "start_date": "2022-07-20",
              "end_date": "2022-08-20",
              "payment_date": "2022-07-18T11:19:30.430Z",
              "order_id": "62d541c2746a1203813b75f7"
              }
          )

          let updateSubscription = await Subscription.findOneAndUpdate({"_id":subscriptionId}, {$set: {"date":sub}});
        }

        
        // subscriptionDate.forEach(function(d){
        //   console.log("Inside For Each Two:");
        //   var startDate = d.start_date;
        //   var endDate = d.end_date;
        //   // console.log("start "+d.start_date+" end "+ d.end_date);
        //   if(startDate!=undefined && startDate.length>0 && endDate!=undefined && endDate.length>0 
        //     && startDate!="Invalid Date" && endDate!="Invalid Date"){
        //       d.start_date = moment(new Date(startDate)).toISOString();
        //       d.end_date = moment(new Date(endDate)).toISOString();
        //   }else{
        //     d.start_date = moment(new Date());
        //     d.end_date = moment(new Date());
        //     console.log(" in else part");
        //   }
        //   sub.push(d);
        // });
        // console.log(sub);
        // let updateSubscription = await Subscription.findOneAndUpdate({"_id":subscriptionId}, {$set: {"date":sub}});
        // console.log(updateSubscription.date);
      });
      console.log("End Looping");
      // res.json({ data : allSubscription.length, allSubscription:allSubscription});
      if (allSubscription.length <= 0) {
        return next(CustomErrorHandler.notFound());
      }
      
    } catch (err) {
      console.log(err)
      return next(err);
    }
  },

  async verifySignaturePaytm1(req, res, next){
    const {checksum, orderId} =req.body;
    let callbackResponse = ''

    const paytmChecksum = checksum
    // const paytmChecksum = data.CHECKSUMHASH
    let params = {};
    params.body = {
      "mid": config.PAYTM_MERCHANT_ID,
      "orderId": orderId,
    };
    var isVerifySignature = PaytmChecksum.verifySignature(JSON.stringify(params.body), config.PAYTM_MERCHANT_ID, paytmChecksum)
    if (isVerifySignature) {
        console.log("Checksum Matched");

        var paytmParams = {};

        paytmParams.body = {
            "mid": config.PAYTM_MERCHANT_ID,
            "orderId": orderId,
        };

        PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_ID).then(function (checksum) {
            paytmParams.head = {
                "signature": checksum
            };

            var post_data = JSON.stringify(paytmParams);

            var options = {

                /* for Staging */
                hostname: 'securegw-stage.paytm.in',

                /* for Production */
                // hostname: 'securegw.paytm.in',

                port: 443,
                path: '/v3/order/status',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': post_data.length
                }
            };

            // Set up the request
            var response = "";
            var post_req = https.request(options, function (post_res) {
                post_res.on('data', function (chunk) {
                    response += chunk;
                });

                post_res.on('end', function () {
                    console.log('Response: ', response);
                    res.write(response)
                    res.end()
                });
            });

            // post the data
            post_req.write(post_data);
            post_req.end();
        });
    } else {
        console.log("Checksum Mismatched");
    }
  },

  async aaa(req, res, next){
    //
    // case '/gettxnstatus':
			if (request.method == "POST") {
				var body = ""
				var ORDER_ID_DONE;
				request.on('data', function (chunk) {
					body += chunk.toString();
					console.log(body)
					ORDER_ID_DONE = JSON.parse(body).ORDERID
					console.log(ORDER_ID_DONE)

				});
				request.on('end', () => {


					var paytmParams = {};

					paytmParams["MID"] = "xxxxxxxxxxxxxxxx";

					paytmParams["ORDERID"] = ORDER_ID_DONE.toString();
					console.log(ORDER_ID_DONE.toString())
					paytm_checksum.genchecksum(paytmParams, paytm_config.MERCHANT_KEY, function (err, checksum) {

						paytmParams["CHECKSUMHASH"] = checksum;
						console.log(paytmParams["CHECKSUMHASH"])

						var post_data = JSON.stringify(paytmParams);

						var options = {

							hostname: 'securegw-stage.paytm.in',



							port: 443,
							path: '/merchant-status/getTxnStatus',//provided by paytm for staging purpose
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
								'Content-Length': post_data.length
							}
						};
						//https://securegw.paytm.in/merchant-status/getTxnStatus 

						var sendingResponse = "";
						var post_req = https.request(options, function (post_res) {
							post_res.on('data', function (chunk) {
								sendingResponse += chunk;
							});

							post_res.on('end', function () {
								console.log('Response: ', sendingResponse);
								response.write(sendingResponse)
								response.end()

							});
						});

						post_req.write(post_data);
						post_req.end();
					});
				})
			} 
  },

  async verifySignaturePaytm(req, res, next){
    let callbackResponse = ''

            req.on('error', (err) => {
                console.error(err.stack)
            }).on('data', (chunk) => {
              console.log("start callback fun...");
                callbackResponse += chunk;
            }).on('end', () => {
              console.log("........................")
              // console.log(JSON.parse(callbackResponse));
                let data = qs.parse(callbackResponse)
                console.log("*********data... ", data);

                data = JSON.parse(JSON.stringify(data))

                const paytmChecksum = data.CHECKSUMHASH
                
                var isVerifySignature = PaytmChecksum.verifySignature(data, config.PAYTM_MERCHANT_ID, paytmChecksum)
                if (isVerifySignature) {
                    console.log("Checksum Matched");

                    var paytmParams = {};

                    paytmParams.body = {
                        "mid": config.PAYTM_MERCHANT_ID,
                        "orderId": data.ORDERID,
                    };

                    PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_ID).then(function (checksum) {
                        paytmParams.head = {
                            "signature": checksum
                        };

                        var post_data = JSON.stringify(paytmParams);

                        var options = {

                            /* for Staging */
                            hostname: 'securegw-stage.paytm.in',

                            /* for Production */
                            // hostname: 'securegw.paytm.in',

                            port: 443,
                            path: '/v3/order/status',
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Content-Length': post_data.length
                            }
                        };

                        // Set up the request
                        var response = "";
                        var post_req = https.request(options, function (post_res) {
                            post_res.on('data', function (chunk) {
                                response += chunk;
                            });

                            post_res.on('end', function () {
                              
                                console.log('Response: ', response);
                                
                                res.write(response)
                                res.end()
                            });
                        });

                        // post the data
                        post_req.write(post_data);
                        post_req.end();
                    });
                } else {
                    console.log("Checksum Mismatched");
                }
            })
  },

  async verifySignaturePaytm(req, res, next){
    var body = '';
    // console.log("8888888888888888888",req);
    req.on('data', function (data) {
      body += data;
    });
  
    req.on('end', function () {
      var html = "";
      // console.log("=========", body);
      var post_data = qs.parse(body);
  
      // received params in callback
      console.log('Callback Response: ', post_data, "\n");
  
  
      // verify the checksum
      
      var checksumhash = post_data.CHECKSUMHASH;
      console.log("6666666666666666");
      console.log(checksumhash);
      // delete post_data.CHECKSUMHASH;
      var result = checksum_lib.verifychecksum(post_data, "2qUztfELxUToIbLr", checksumhash);
      console.log("Checksum Result => ", result, "\n");
  
  
      // Send Server-to-Server request to verify Order Status
      var params = { "MID": config.PAYTM_MERCHANT_ID, "ORDERID": post_data.ORDERID };
  
      checksum_lib.genchecksum(params, "2qUztfELxUToIbLr", function (err, checksum) {
        console.log("ccccccccccccccccccccccccc");
        console.log(checksum);
        params.CHECKSUMHASH = checksum;
        post_data = 'JsonData=' + JSON.stringify(params);
  
        var options = {
          hostname: 'securegw-stage.paytm.in', // for staging
          // hostname: 'securegw.paytm.in', // for production
          port: 443,
          path: '/merchant-status/getTxnStatus',
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': post_data.length
          }
        };
  
  
        // Set up the request
        var response = "";
        var post_req = https.request(options, function (post_res) {
          post_res.on('data', function (chunk) {
            response += chunk;
          });
  
          post_res.on('end', function () {
            console.log('S2S Response: ', response, "\n");
  
            var _result = JSON.parse(response);
            if(_result.STATUS == "TXN_SUCCESS"){
              res.send("payment success");
            }else{
              res.send("payment failed");
            }
          //   res.render('response', {
          //     'data': _result
          //   })
          });
        });
  
        // post the data
        post_req.write(post_data);
        post_req.end();
      });
    });
  },


  async payNow(req, res){
    const {amount, name, email, phone} = req.body;
    var paymentDetails = {
        amount: amount,
        customerId: name.replace(/\s/g,''),
        customerEmail: email,
        customerPhone: phone 
    }
  if (!amount || !email || !phone) {
    res.status(400).send('Payment failed')
  } else {
    var params = {};
    params['MID'] = config.PAYTM_MERCHANT_ID;
    params['WEBSITE'] = "WEBSTAGING";
    params['CHANNEL_ID'] = 'WEB';
    params['INDUSTRY_TYPE_ID'] = 'Retail';
    params['ORDER_ID'] = 'TEST_' + new Date().getTime();
    params['CUST_ID'] = paymentDetails.customerId;
    params['TXN_AMOUNT'] = paymentDetails.amount;
    params['CALLBACK_URL'] = 'http://localhost:5001/callback';
    params['EMAIL'] = paymentDetails.customerEmail;
    params['MOBILE_NO'] = paymentDetails.customerPhone;


    checksum_lib.genchecksum(params, "2qUztfELxUToIbLr", function (err, checksum) {
      console.log(params);
      var txn_url = "https://securegw-stage.paytm.in/theia/processTransaction"; // for staging
    //   var txn_url = "https://securegw.paytm.in/theia/processTransaction"; // for production
      console.log("*********0000000000000  ");
      console.log(checksum);
      var form_fields = "";
      for (var x in params) {
        form_fields += "<input type='text' name='" + x + "' value='" + params[x] + "' >";
      }
      form_fields += "<input type='text' name='CHECKSUMHASH' value='" + checksum + "' >";
      console.log("ffffffffffffffformfield");
      console.log(form_fields);
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.write('<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' + txn_url + '" name="f1">' + form_fields + '</form><script type="text/javascript">document.f1.submit();</script></body></html>');
      res.end();
    });
  }
    
  },
  // async getAllDueSubscription(req, res, next) {
  //     var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
  //     // var expiryDate = moment(startdate, "DD-MM-YYYY").add(5, 'days');
  //     // let expiryDate = moment(new Date(upcomingDueDate)).toISOString();
  //     let expiryDate = new Date(new Date("2022-07-20").toISOString());
  //     console.log("expiryDate ", expiryDate)
  //   try {
  //     var limit = parseInt(req.query.limit);
  //     var pageNumber = parseInt(req.query.page);
  //     const skip = (pageNumber - 1) * limit;
  //     let count = await Subscription.find({
  //       $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] },
  //       "date.end_date":{
  //         $eq: "2022-08-24T07:06:52.120Z"
  //       }
  //     }).countDocuments();
  //     const subscription = await Subscription.find({
  //        $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", 0] }, 'Pending'] },
  //        "date.end_date":{
  //           $eq: "2022-08-24T07:06:52.120Z"
  //        }
  //     })
  //     .populate('user_id').populate('user_car_id').populate({
  //       path: 'user_car_id',
  //       populate: {
  //         path: 'car_model'
  //       }
  //     }).populate({
  //       path: 'user_car_id',
  //       populate: {
  //         path: 'car_model',

  //         populate: {
  //           path: 'car_brand_id'
  //         }
  //       }
  //     })
  //     .skip(skip).limit(limit).sort('-createdAt');
  //     if (!subscription) {
  //       return next(CustomErrorHandler.notFound());
  //     }
  //     res.json({ status: true, message: "found", data: {count:count, users: subscription } });
  //     // res.json(user);
  //   } catch (err) {
  //     return next(err);
  //   }
  // },

  // async getAllDueSubscription(req, res, next) {
  //   try {
  //     var dateToday = new Date();
  //     dateToday = moment(dateToday).format("DD-MM-YYYY");
  //     var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
  //     upcomingDueDate = moment(upcomingDueDate).format("DD-MM-YYYY");

  //     const limit = parseInt(req.query.limit);
  //     const page = parseInt(req.query.page);
  //     const skip = (page - 1) * limit;
  //     // if (limit == null || limit < 1)
  //     //    limit = 100;
  //     let count = await Subscription.countDocuments();
  //     // let count = await Subscription.countDocuments({ $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } });
  //     const sub = await Subscription.find({ 
  //       $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] },
  //     })
  //     .populate('user_id').populate('user_car_id').populate({
  //       path: 'user_car_id',
  //       populate: {
  //         path: 'car_model'
  //       }
  //     }).populate({
  //       path: 'user_car_id',
  //       populate: {
  //         path: 'car_model',

  //         populate: {
  //           path: 'car_brand_id'
  //         }
  //       }
  //     }).skip(skip).limit(limit).sort('-createdAt');

  //     var dueSubscription = [];
      
  //     // for (var i = 0; i < sub.length; i++) {
  //     //   var subscriptionId = sub[i]._id;
  //     //   const lastElem = await Subscription.find({ '_id': subscriptionId }, { 'date': { $slice: ["$date", -1] }, },);
  //     //   var currentDate = dateToday;
  //     //   var upcomingSubscriptionDueDate = upcomingDueDate;
  //     //   var lastSubscriptionEndDate = moment(lastElem[0].date[0].end_date).format("DD-MM-YYYY");
  //     //   if (lastElem[0].date[0].payment_status == 'Pending' && lastSubscriptionEndDate < currentDate) {
  //     //     dueSubscription.push(sub[i]);   
  //     //   } else if(lastElem[0].date[0].payment_status == 'Pending' 
  //     //   && lastSubscriptionEndDate < upcomingSubscriptionDueDate && lastSubscriptionEndDate > currentDate) {
  //     //     dueSubscription.push(sub[i]);
  //     //   } else {
  //     //     // console.log('Do Nothing');
  //     //   }
  //     // }
  //     // res.json({ status: true, message: "Due subscription found", data: {TotalCount:count,DataCount: dueSubscription.length, users: dueSubscription}});
  //     res.json({ status: true, message: "Due subscription found", data: {count:count, users: sub}});
  //   }
  //   catch (err) {
  //     return next(err);
  //   }
  // },

  // async getCleanerDetails(req, res, next) {
  //   var userId = req.body._id;
  //   try {
  //     const user = await User.findOne({_id: userId});
  //     let localityId = user.locality_id;
  //     // console.log(localityId);

  //     const customer_address = await CustomerAddress.findOne({locality_id: localityId});
  //     console.log(customer_address.customer_id);
  //     let customerId = customer_address.customer_id;
  //     const query = {
  //         $and: [
  //           {user_id: customerId},
  //           {close_subscription: {$ne: "CLOSE"}}
  //         ]
  //     }

  //     let sub = await Subscription.find(query).populate("user_id").populate("user_car_id");
  //     // console.log(sub)
  //     sub.map(async(s)=> {
  //       console.log("***")
  //       // let users_id = s.user_id;
  //       // console.log(users_id.user_id);
  //       // const orders = await Orders.find({'user_id._id':userId}).populate("customer_locality_id");
  //     })

  //     const order = await Orders.find({'user_id._id':userId}).populate("customer_locality_id");
      
    
      
  //     res.json({ status: true, message: "found", data: { count:user.length, order, users: [{user_id: user, customer_address}] } });
  //     // res.json(user);
  //   } catch (err) {
  //     return next(err);
  //   }
  // },

  // async getCleanerDetails(req, res, next) {
  //   var id = req.body._id;
  //   try {
  //     const order = await Orders.find({'user_id._id':id}).populate("customer_locality_id");
  //     if (!order) {
  //       return next(CustomErrorHandler.notFound());
  //     }
  //     order.map(async(o)=>{
  //       let customerId = o.customer_id;
  //       customerId = customerId._id;
  //       // console.log(customerId);
  //       const query = {
  //         $and: [
  //           {user_id: customerId},
  //           {
  //             close_subscription: {$ne: "CLOSE"}
  //           }
  //         ]
  //       }
  //       let subscription = await Subscription.find(query);
  //       // console.log(subscription);
  //       if(subscription.length>0){
  //          console.log("****");
  //       }else{
  //         console.log("else");
  //       }
  //     });
  //     res.json({ status: true, message: "found", data: { count:order.length, users: order } });
  //     // res.json(user);
  //   } catch (err) {
  //     return next(err);
  //   }
  // },

  // customerAddress.map(async(cus)=>{
        //     customerId = cus.customer_id;
        //     // customerAllId.push(customerId);
        //     // console.log("inside map customerId: ", customerId);
        //     const query = {
        //       $and : [
        //         {user_id: customerId},
        //         {"close_subscription": {$ne : "CLOSE"}}
        //       ]
        //     };
        //     let subscription = await Subscription.findOne(query).populate('user_id').populate('user_car_id');
            
        //     if(subscription != null){
        //       console.log("if" , subscription);

        //       allSubscriptionData.push(subscription);
        //     }else{
        //       // console.log("else")
        //       // console.log(subscription);
        //     }
            
        // });

        // if(allSubscriptionData){
        //   res.json({
        //     status: true,
        //     message: "user found",
        //     count: allSubscriptionData.length,
        //     data: allSubscriptionData,
        //   });
        // }else {
        //   res.json({
        //     status: true,
        //     message: "no user found",
        //     data: allSubscriptionData,
        //   });
        // }
  // order.map(async(o)=>{
  //   let orderId = o._id;
  //   const query = {
  //     $and: [
  //       {"date.order_id": orderId},
  //       {close_subscription: {$ne : "CLOSE"}}
  //     ]
  //   }
  //   let sub = await Subscription.find(query).populate("user_id").populate("user_car_id");
  //   if(sub.length>0){
  //     const order = await Orders.findOne({'_id':orderId}).populate("customer_locality_id");
  //     c++;
  //     // console.log(order);
  //     console.log("***", c);
  //     orderArrayData.push(order)
  //     // res.json({ status: true, message: "found", data: { count:order.length, users: order} });
  //   }
  //   console.log(orderArrayData);
  // });
  
  async getDueSubscriptionExcel(req, res, next) {
    console.log('Download due subscription excel');
    // get subscription whose expiry date has been expired and payment status is pending and 
    // the upcoming subscription going to be expired in next five days
    try {
        var dateToday = new Date();
        dateToday = moment(dateToday).format("DD-MM-YYYY");
        var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
        upcomingDueDate = moment(upcomingDueDate, "DD-MM-YYYY").toISOString();

        // const cus = await Subscriptions.find({ "date.end_date": { $lte: fiveDaysInTheFuture, $gte: dateToday } }).populate('user_id').populate('user_car_id');

        // const cus = await Subscriptions.find({ "date.end_date": { $lte: fiveDaysInTheFuture, $gte: dateToday } }).populate('user_id').populate('user_car_id');
        const cus = await Subscriptions.find({
            $and: [
                // { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, dateToday] } },
                { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
            ]
        }).populate('user_id').populate('user_car_id').populate({
            path: 'user_car_id',
            populate: {
              path: 'car_model'
            }
          }).populate({
            path: 'user_car_id',
            populate: {
              path: 'car_model',
    
              populate: {
                path: 'car_brand_id'
              }
            }
          });
        console.log("data:",cus.length);
        var workbook = new ExcelJS.Workbook();
        var worksheet = workbook.addWorksheet('My Sheet');
        worksheet.columns = [
            { header: 'Customer Name', key: 'customer_name', width: 32 },
            { header: 'Contact', key: 'contact', width: 32 },
            { header: 'Email', key: 'email', width: 32 },
            { header: 'Car Number', key: 'car_no', width: 32 },
            { header: 'Renewal Count', key: 'renew_count', width: 32 },
            { header: 'Start Date', key: 'strd', width: 32 },
            { header: 'End Date', key: 'endd', width: 32 }
        ];

        for (var i = 0; i < cus.length; i++) {
            console.log('cus.length',cus.length);
            const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);
            // if (cus[i].user_id != null) {
                var currentDate = Date.parse(dateToday.split("-").reverse().join("-"));
                var upcomingSubscriptionDueDate = Date.parse(upcomingDueDate.split("-").reverse().join("-"));
                var lastSubscriptionEndDate = Date.parse(lastElem[0].date[0].end_date.split("-").reverse().join("-"));
                if (lastElem[0].date[0].payment_status == 'Pending' && lastSubscriptionEndDate < currentDate) {
                    // past subscriptions with payment status pending
                    worksheet.addRow({ customer_name: cus[i].user_id.name, contact: cus[i].user_id.contact, email: cus[i].user_id.email, car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'', renew_count: cus[i].renewal_count, strd: lastElem[0].date[0].start_date, endd: lastElem[0].date[0].end_date }).alignment = { vertical: 'top', horizontal: 'left' };
                } else if(lastElem[0].date[0].payment_status == 'Pending' 
                    && lastSubscriptionEndDate < upcomingSubscriptionDueDate && lastSubscriptionEndDate > currentDate) {
                    // when expiry date of subscription is less than the upcoming dueDate and payment status is pending
                    worksheet.addRow({ customer_name: cus[i].user_id.name, contact: cus[i].user_id.contact, email: cus[i].user_id.email, car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'', renew_count: cus[i].renewal_count, strd: lastElem[0].date[0].start_date, endd: lastElem[0].date[0].end_date }).alignment = { vertical: 'top', horizontal: 'left' };
                } else {
                    console.log('Do Nothing');
                }
            // }
        }
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader("Content-Disposition", "attachment; filename=" + "DueSubscriptionReport.xlsx");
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
  async addProducts(req, res, next){
    try{
      let files= [];
      if(req.files) {
        var fileKeys = Object.keys(req.files);
            fileKeys.forEach(function(key) {
            files.push(req.files[key]);
        });
        console.log('filekeys', fileKeys);
      }else{
        console.log("else")
      }
      console.log("body: ", req.body);
      const { name, status, type, description,unit_price, images } = req.body;
      console.log("**********", req.files); 
      // if (images.length === 0) {
        // return res.json({
        //   status: false,
        //   message: "atleast one image is required",
        //   data: [],
        // });
      // } else {
        
      //   var updatedProductImageArray = [];
      //   images.map(async (product)=>{
      //       console.log('in for loop');
      //       console.log("PP", product);
      //       // var url = "http://13.59.14.74/dev/carnehlao-server"+product['imgUrl'];
      //       // console.log(url);
      //       // var response = await fetch(url);
      //       // copnsole.log(response);
      //       // var buffer = await response.buffer();
      //       // console.log('buffer', buffer);

      //     var timestamp = Math.floor(new Date().getTime() / 1000);
      //     console.log("timestamp:"+timestamp);
      //     var filename = timestamp+'.png';
      //     var originalFilePath='./resources/products/origin/'+filename;
      //     var origFileUrl='/resources/products/origin/'+filename;
      //     var thumbfilename = 'thumb_'+filename;
      //     var thumbFilePath='./resources/products/thumb/'+thumbfilename;
      //     var thumbFileUrl='/resources/products/thumb/'+thumbfilename;
    
      //     // var saveOrigin = await sharp(buffer)
      //     //       .resize({fit: sharp.fit.contain,width:600,height:400,background:{r: 255, g: 255, b: 255, alpha: 1}}).toFile(originalFilePath);
      //     // console.log('saveOrigin: ', saveOrigin);
          
      //     // var saveThumb = await sharp(buffer).resize({fit: sharp.fit.contain,width:260,height:160,
      //     //           background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);
      //     // console.log('saveThumb: ', saveThumb);
    
      //     var imageObject = {'imgUrl':origFileUrl,'thumbUrl':thumbFileUrl};
      //     console.log('imageObject: ', imageObject);
    
      //     updatedProductImageArray.push(imageObject);
      //   })


      //   const serviceitem = new ServiceItem({
      //     name,
      //     status,
      //     type,
      //     description,
      //     object_id,
      //     unit_price,
      //     images: updatedProductImageArray
      //   });
      //   // const result = await serviceitem.save();
      //   return res.json({
      //     status: true,
      //     message: "Product Added Successfully",
      //     data: [],
      //   });
      // }
    }catch(err){
      console.log(err);
    }
  },
  async updateProductItem(req,res) {
    try{
      console.log('Add New Product | Request');
      let productId = req.params.id;
      await uploadMultiProduct(req, res);
      let {name, status, type, description, unit_price, images} = req.body;
      console.log("body ", req.body);
      console.log("files: ", req.files);

      const files = [];
      if(req.files) {
          var fileKeys = Object.keys(req.files);
              fileKeys.forEach(function(key) {
              files.push(req.files[key]);
          });
      }
      let promises = [];
      let newImageUploaded = [];
      console.log('total files:'+files.length);
      if(files != undefined && files.length > 0) {
        for(let i=0;i<files.length;i++) {
            console.log(files[i]);
            let file = files[i];
            let customfilename = '';
            // Create Filename original and thumb
            var timestamp = Math.floor(new Date().getTime() / 1000);
            customfilename =  timestamp + path.extname(file.name);
            // customfilename = file.filename;
            let thumbfilename =  'thumb_' + timestamp+'.webp';
            console.log("thumbfilename:",thumbfilename);
            // Create savePath url and upload the file
            let savePath = path.join('./', 'resources', 'temp', customfilename);
            var custFilePath='./resources/products/origin/'+ customfilename;
            var thumbFilePath='./resources/products/thumb/'+ thumbfilename;
            console.log("thumbFilePath:",thumbFilePath);
            promises.push(file.mv(savePath));
            // Create Thumb image from original image
            var fileTempPath = './resources/temp/'+customfilename;
            var fileBuffer = filestream.readFileSync(path.join(__dirname, fileTempPath));
  
            let originalFileUpload = await sharp(fileTempPath).resize({
                fit: sharp.fit.contain,
                background:{r: 255, g: 255, b: 255, alpha: 1}})
                .toFile(custFilePath);
  
            let thumbFileUpload = await sharp(fileTempPath).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    
            console.log(custFilePath);
  
            // create Image Object to upload into database
            var fileRelativePath = '/resources/products/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/products/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
          }
          await Promise.all(promises); 
          console.log('newImageUploaded');
          console.log(newImageUploaded);
          // update product to database with newuploadedImage
          let updateProduct = ServiceItem.findByIdAndUpdate(productId, {
            name,
            status,
            type,
            description,
            unit_price,
            images: newImageUploaded
          },{new:true});
          updateProduct.exec(function (err, data) {
            if (err) throw err;
            return res.json({
              status: true,
              message: "updated product item",
              data: data,
            });
          });
      }
    }catch(err){
      console.log(err)
    }
  },
  async optimizeProductsImages(req, res) {
    console.log("dowmload url");
    var allProducts = await ServiceItem.find({type:"Product",images:{$ne:null}},{'images':1});
    for await(const product of allProducts){
        console.log("in for product");
        console.log("********",product.images);
        console.log(typeof(product));
        console.log(product._id);
        console.log(product.length);
        // console.log(allProducts[0]);
        var url;
        console.log("product._id");
        // const copy = Object.assign({}, product);
        // console.log(copy);
        var productId = product._id;
        var productImage = product.images;
        if(productImage.length <= 0) {
            continue;
        }
        var updatedProductImageArray = [];
        for await(const item of productImage) {
            console.log('in for loop');
            url = "http://13.59.14.74/carnehlao-server"+item['imgUrl'];
            console.log(url);
            // var response = await fetch(url);
            // copnsole.log(response);
            // var buffer = await response.buffer();
            console.log('buffer');
            // console.log(buffer);
            
            var timestamp = Math.floor(new Date().getTime() / 1000);
            console.log("timestamp:"+timestamp);
            var filename = timestamp+'.png';
            var originalFilePath='./resources/products/origin/'+filename;
            var origFileUrl='/resources/products/origin/'+filename;
            var thumbfilename = 'thumb_'+filename;
            var thumbFilePath='./resources/products/thumb/'+thumbfilename;
            var thumbFileUrl='/resources/products/thumb/'+thumbfilename;
            // filename rename as epoch time
            // compress and save with sharp original file as webP
            // var saveOrigin = await sharp(buffer)
            // .resize({fit: sharp.fit.contain,width:600,height:400,background:{r: 255, g: 255, b: 255, alpha: 1}}).toFile(originalFilePath);
            // console.log('saveOrigin');
            // console.log(saveOrigin);
            // var saveThumb = await sharp(buffer).resize({fit: sharp.fit.contain,width:260,height:160,
            //     background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);
            // console.log('saveThumb');
            // console.log(saveThumb);
            // create thumb and save file in the folder as thumb_filename as webp 
            var imageObject = {'imgUrl':origFileUrl,'thumbUrl':thumbFileUrl};
            updatedProductImageArray.push(imageObject);
            // filestream.writeFile(`./resources/products/image.jpg`, buffer, () => 
            // console.log('finished downloading!'));
        }
        console.log('response');
        // var updateProductImages = await ServiceItem.findOneAndUpdate({"_id":productId},{$set:{"images":updatedProductImageArray}});
    }
    res.json({success: true, msg: 'Products Updated',data:allProducts.length});
  },
  async addProductsss(req, res, next) {
    const url = "resources/products/";
    const { name, status, type, description,unit_price, images } = req.body;
    console.log(req.body.images);

    var productImages = [];
    productImages.push(images);
    var updatedProductImageArray = [];
    productImages.map(async (product)=>{


      var originalFilePath='./resources/products/origin/'+filename;
      var origFileUrl='/resources/products/origin/'+filename;
      var thumbfilename = 'thumb_'+filename;
      var thumbFilePath='./resources/products/thumb/'+thumbfilename;
      var thumbFileUrl='/resources/products/thumb/'+thumbfilename;

      var saveOrigin = await sharp(buffer)
            .resize({fit: sharp.fit.contain,width:600,height:400,background:{r: 255, g: 255, b: 255, alpha: 1}}).toFile(originalFilePath);
      console.log('saveOrigin: ', saveOrigin);
      
      var saveThumb = await sharp(buffer).resize({fit: sharp.fit.contain,width:260,height:160,
                background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);
      console.log('saveThumb: ', saveThumb);

      var imageObject = {'imgUrl':origFileUrl,'thumbUrl':thumbFileUrl};

      updatedProductImageArray.push(imageObject);
    })

    // await uploadMultiProduct(req, res);
    // const originalfileName = req.file.originalname
    // const thumbfileName = req.file.thumbfilename

    // let object_id = "hgfgdtdgdfj";
    // const serviceitem = new ServiceItem({
    //   name: name,
    //   status,
    //   type,
    //   description,
    //   object_id,
    //   unit_price,
    //   images: updatedProductImageArray
    // });
    // try {
    //   const result = await serviceitem.save();
    //   console.log(result);
    //   res.json({
    //     status: true,
    //     message: "Product Added Successfully",
    //     data: result,
    //   });
    // } catch (err) {
    //   res.json({
    //     status: false,
    //     message: "Product Add Failed",
    //     data: err,
    //   });
    //   return next(err);
    // }
  }, 

};


module.exports = scheduleController;
 // console.log("Subscription Date Count:",subscriptionDate.length);
        // if(subscriptionDate=== null){
        //   console.log("matched")
        //   // let startDate = "2022-08-18T00:00:00.000Z"
        //   sub.push(
        //     {
        //       "payment_status": "Pending",
        //       "_id": "62d541c2746a1203813b75fa",
        //       "quantity": 1,
        //       "unit_price": 2200,
        //       "discount_per": 0,
        //       "tax_percent": 0,
        //       "total_amount": 2200,
        //       "start_date": "2022-07-20",
        //       "end_date": "2022-08-20",
        //       "payment_date": "2022-07-18T11:19:30.430Z",
        //       "order_id": "62d541c2746a1203813b75f7"
        //       }
        //   )

        //   let updateSubscription = await Subscription.findOneAndUpdate({"_id":subscriptionId}, {$set: {"date":sub}});
        // }

        // if(startDate!=undefined && startDate.length>0 && endDate!=undefined && endDate.length>0 
          //   && startDate!="Invalid Date" && endDate!="Invalid Date"){
          //     d.start_date = moment(new Date(startDate)).toISOString();
          //     d.end_date = moment(new Date(endDate)).toISOString();
          // }else{
          //   d.start_date = moment(new Date());
          //   d.end_date = moment(new Date());
          //   console.log(" in else part");
          // }

//----------------- on every monday morning at 7 am
// var job = schedule.scheduleJob('*/2 */4 * * */1', function(){
//   console.log('Your scheduleJob!');
//   // job.cancel()
// });
// const data = [];
// data["userId"] = "627e273642b67e5ec9e6411b";
// data["type"] = null;
// data["title"] = "FEEDBACK FORM";
// data["message"] = "its means a lot if you provide your valuable feedback to us so that we could improve the app in the future , Thank you .";
// data["order_id"] = null;
// data['deviceToken'] = "dXLag2l8RE6V5EcazmI3aO:APA91bGbzaiJtupbaJPzdSsdJf1qqZO28lmgl428j53rhqKb5YvN3QrF3iiFsfJg4zzEe3xlA6dZPIUZLTMZauTq9-dBxnaX6iQLVI8rh7tzjdT-4M_KMLZvqPbEV1FiwxzNzoh4BJY4";
// // const job1 = schedule.scheduleJob({hour: 4, minute:23, dayOfWeek: 2}, function(){
// //   console.log('Your scheduleJob!');
// // });

// // every 2sec 
// var job = schedule.scheduleJob('*/2 * * * * *', function(){
//     console.log('Your scheduleJob!');
//     NotificationController.sendNotification(data);
//     job.cancel()
// });

if(payment_mode == 'online'){
  const data = [];
  data["userId"] = userId;
  data["type"] = config.CREATE_ORDER;
  data["title"] = "WELCOME ON BOARD";
  data['payment_status'] = payment_status;
  data["message"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Any concern raised will be resolved in 24 hours. HAPPY CLEANING🙂🙂";
  data["order_id"] = orderId;
  NotificationController.sendNotification(data);

  const emailData=[];
  emailData['usermail']=customerId.email
  emailData['order_id']=orderId
  emailData['type'] = config.CREATE_ORDER;
  emailData['title']="WELCOME ON BOARD";
  emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner.Any concern raised will be resolved in 24 hours.HAPPY CLEANING🙂🙂';
  NotificationController.sendMail(emailData);
}else{
  const data = [];
  data["userId"] = userId;
  data["type"] = config.ORDER_RECEIVED;
  data["title"] = "ORDER RECEIVED";
  data['payment_status'] = payment_status;
  data["message"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. Any concern raised will be resolved in 24 hours. HAPPY CLEANING🙂🙂";
  data["order_id"] = orderId;
  NotificationController.sendNotification(data);

  const emailData=[];
  emailData['usermail']=customerId.email
  emailData['order_id']=orderId
  emailData['type'] = config.CREATE_ORDER;
  emailData['title']="ORDER RECEIVED";
  emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. Any concern raised will be resolved in 24 hours.HAPPY CLEANING🙂🙂';
  NotificationController.sendMail(emailData);
}
const data = [];
        data["userId"] = req.body.user_id;
        data["type"] = null;
        data["title"] = "FEEDBACK FORM";
        data["message"] = "its means a lot if you provide your valuable feedback to us so that we could improve the app in the future , Thank you .";
        data["order_id"] = null;
        data['deviceToken'] = req.body.deviceToken
        
    var job = schedule.scheduleJob('*/2 * * * * *', function(){
        console.log('Your scheduleJob!');
        NotificationController.sendNotification(data);
        job.cancel()
    });
let compDate1 = new Date().getDate();
  let compDate2 = new Date(renew5).getDate();
  console.log('compDate1: ', compDate1, "compDate2: ", compDate2);
  let totalOrders =await Order.aggregate([
    {
        $match: {
            $expr: {
                $eq: [{$month: "$createdAt"}, month]
            }
        }
    },
    // {
    //     $group: {
    //         _id: {$year: "$createdAt"},
    //         count: {$sum: 1}
    //     },
    // },
    {
        $project: {
          date: {$dateToString: {format: '%Y-%m-%d', date: '$createdAt'}}
        },
      },
      {
        $group: {
          _id: "$date",
          count: {$sum: 1}
        }
      },
    

]);

let totalOrder =await Order.aggregate([
  // {
  //     $match: {
  //         $expr: {
  //             $eq: [{$month: "$createdAt"}, month]
  //         }
  //     }
  // },
  // {
  //     $group: {
  //         _id:  { 
  //             month: { $month: { $toDate: "$date" } },
  //             year: { $year: { $toDate: "$date" } }
  //         },
  //         count: {$sum: 1}
  //     },
  // },
  {
      $group: {
          _id:  { $dateToString: { format: "%Y-%m-%d", date: "$createdAt"} },
          count: {$sum: 1}
      },

  },
  { $sort: { _id: 1 } }
]);

aggregate([
  // current aggregation stages,
  {
      $facet: {
          "dayMonthStatus": [
              { $group: { _id: { "dayMonth": "$createdAt" }, count: { $sum: 1 } } }
          ],
          "monthStatus": [
              { $group: { _id: {  "month": "$createdAt" }, count: { $sum: 1 } } }
          ],
          "yearStatus": [
              { $group: { _id: {  "year": "$createdAt" }, count: { $sum: 1 } } }
          ],
          "weekStatus": [
              { $group: { _id: {  "week": "$createdAt" }, count: { $sum: 1 } } }
          ]
      }
  }
]);
if(new Date(currentDate).getTime()<=new Date(afterExpiry).getTime()){
  console.log("if : ");
}else if(1){
  console.log("else : ");
}

else if(1){
//     $match: {
//         $expr: {
//             $and: [
//                 {"$gt": [{"$dayOfWeek": "$createdAt"}, 1]},
//                 {"$lt": [{"$dayOfWeek": "$createdAt"}, 7]}
//             ]
//         },
//     }
// },
// {
//     $group: {
//         _id: {
//             "Date": { 
//                 $dateToString: { 
//                     format: "%Y-%m-%d", 
//                     date: "$createdAt" 
//                 } 
//             }, 
//             "weekNumber": {
//                 $dateToString: { 
//                     format: "%Y-%m", 
//                     date: "$createdAt" 
//                 } 
//             }, 
//             "role": "$customROLE",
//         },
//         uniqueDayCount: {"$addToSet": "$_id"},
//     }
// },
// {
//     $group: {
//         _id: {"weekNumber": "$_id.weekNumber", Role: "$_id.role"},
//         Count: {$sum: {$size: "$uniqueDayCount"}},
//     }
// },
}

// {
                //     $match: {
                //         "$expr": {
                //             "$and": [
                //                 {"$gt": [{"$dayOfWeek": "$createdAt"}, 1]},
                //                 {"$lt": [{"$dayOfWeek": "$createdAt"}, 7]}
                //             ]
                //         },
                //     }
                // },
              //   {
              //     $group: {
              //         _id: {Dates: {$week: "$createdAt"}, Role: "$role"},
              //         uniqueCount: {$addToSet: "$id"}
              //     }
              // },
              // {
              //     $project: {
              //         "_id": parseInt(0),
              //         "WeekNumber": "$_id.Dates",
              //         "ROLE": "$_id.Role",
              //         "TOTALUSERS": {$size: "$uniqueCount"}
              //     }
              // },
///
            //   { $group: {
            //     _id: { $dateTrunc: { date: "$createdAt", unit: "week", startOfWeek: "monday" } },
            //     total: { $count: {} }
            //   }
            // },

            let totalOrderWeekly = await Order.aggregate( [
              {
                  "$group": {
                    "_id": {
                      "week": {
                        "$week": {"$subtract": ["$createdAt", 25200000]}  // <-- Changes timezone to -07:00
                      },
                      "year": {
                        "$year": {"$subtract": ["$createdAt", 25200000]}  // <-- Changes timezone to -07:00
                      },
                    },
                    // <-- Add keys to be added in group along with its logics
                    Count: {
                      $sum: 1
                    }
                  },
              },
                {
                  "$project": {
                    "_id": {
                      "startDate": {
                        "$dateToString": {
                          "date": {
                            "$dateFromParts": {
                              "isoWeekYear": "$_id.year",
                              "isoWeek": "$_id.week"
                            }
                          },
                          "format": "%Y-%m-%d",
                        },
                      },
                      "endDate": {
                        "$dateToString": {
                          "date": {
                            "$add": [
                              {
                                "$dateFromParts": {
                                  "isoWeekYear": "$_id.year",
                                  "isoWeek": "$_id.week"
                                }
                              },
                              518400000,
                            ],
                          },
                          "format": "%Y-%m-%d",
                        },
                      },
                    },
                    // <-- Add remaining keys to be projected
                    Count: "$Count",
                  },
                },
              { $sort : { "_id" : 1 } }
          ]);
///////////////////////////////
          let totalOrderWeekly1 = await Order.aggregate( [
            {
                $group: {
                  _id: {
                    "at": {
                      $week: {
                        date: "$createdAt",
                        timezone: "-0500"
                      },
                    },
                    "year": {
                        "$year": "$createdAt"
                    },
                  },
                  Count: {
                    $sum: 1
                  },
                  minDate: {
                    $min: "$createdAt",
                  }
                }
              },
              {
                "$project": {
                  "_id": "$_id.at",
                  "Count" : "$Count",
                  "startDate": {
                    $dateToString: {
                      format: "%Y-%m-%d",
                      date: {
                        // convert date
                        $subtract: [
                          "$minDate",
                          {
                            $multiply: [
                              {
                                $subtract: [
                                  {
                                    $isoDayOfWeek: "$minDate"
                                  },
                                  1
                                ]
                              },
                              86400000
                            ]
                          }
                        ]
                      }
                    }
                  },
                  "endDate": {
                    $dateToString: {
                      format: "%Y-%m-%d",
                      date: {
                        // convert date
                        $subtract: [
                          "$minDate",
                          {
                            $multiply: [
                              {
                                $subtract: [
                                  {
                                    $isoDayOfWeek: "$minDate"
                                  },
                                  7
                                ]
                              },
                              86400000
                            ]
                          }
                        ]
                      }
                    }
                  }
                }
              },
            { $sort : { "_id" : 1 } }
        ]);
        ////////
        // {
        //   $match: {
        //     $and: [
        //       {"createdAt": {$gte: new Date(new Date("$startDate").setHours(00, 00, 00))}},
        //       {"createdAt": {$lte: new Date(new Date("$endDate").setHours(23, 59, 59))}},
        //    ],
        //   }
        // },

////////////////////////old dash        //////////////////
// let totalOrderWeekly = await Order.aggregate( [
            //     {
            //         $group: {
            //           _id: {
            //             "at": {
            //               $week: {
            //                 date: "$createdAt",
            //                 timezone: "-0500"
            //               },
            //             }
            //           },
            //           Count: {
            //             $sum: 1
            //           },
            //           minDate: {
            //             $min: "$createdAt",
            //           }
            //         }
            //       },
            //       {
            //         "$project": {
            //           "_id": "$_id.at",
            //           "Count" : "$Count",
            //           "startDate": {
            //             $dateToString: {
            //               format: "%Y-%m-%d",
            //               date: {
            //                 // convert date
            //                 $subtract: [
            //                   "$minDate",
            //                   {
            //                     $multiply: [
            //                       {
            //                         $subtract: [
            //                           {
            //                             $isoDayOfWeek: "$minDate"
            //                           },
            //                           1
            //                         ]
            //                       },
            //                       86400000
            //                     ]
            //                   }
            //                 ]
            //               }
            //             }
            //           },
            //           "endDate": {
            //             $dateToString: {
            //               format: "%Y-%m-%d",
            //               date: {
            //                 // convert date
            //                 $subtract: [
            //                   "$minDate",
            //                   {
            //                     $multiply: [
            //                       {
            //                         $subtract: [
            //                           {
            //                             $isoDayOfWeek: "$minDate"
            //                           },
            //                           7
            //                         ]
            //                       },
            //                       86400000
            //                     ]
            //                   }
            //                 ]
            //               }
            //             }
            //           }
            //         }
            //       },
            //     { $sort : { "_id" : 1 } }
            // ]);


            // if (payment_mode == "online") {
            //   var paytmParams = {};
            //   console.log("online")
            //   paytmParams.body = {
            //     requestType: "Payment",
            //     mid: config.PAYTM_MERCHANT_ID,
            //     websiteName: "WEBSTAGING",
            //     orderId: orderId,
            //     callbackUrl: "http://localhost:5001/api/callback",
            //     txnAmount: {
            //       value: payable_amount,
            //       currency: "INR",
            //     },
            //     userInfo: {
            //       custId: customerId._id,
            //     },
            //   };
    
    
            //   logger.info(typeof JSON.stringify(paytmParams.body));
    
            //   console.log("paytmParams.body: ", JSON.stringify(paytmParams.body));
              
            //   // Make sure the credential that you use for generating the checksum must be same as the data you send to the app, 
            //   // else you will get an “Invalid checksum Error”.
            //   PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_KEY).then(function(checksum){
                
            //     console.log("checksum...", JSON.stringify(checksum));
            //     console.log("*****");
            //     paytmParams.head = {
            //       "signature"    : checksum
            //     };
            
            //     var post_data = JSON.stringify(paytmParams);
            //     console.log("***post_data****", post_data);
            //     console.log("-----------------------******");
            //     var options = {
            
            //         /* for Staging */
            //         hostname: 'securegw-stage.paytm.in',
            
            //         /* for Production */
            //         // hostname: 'securegw.paytm.in',
            
            //         port: 443,
            //         path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${orderId}`,
            //         method: 'POST',
            //         headers: {
            //             'Content-Type': 'application/json',
            //             'Content-Length': post_data.length
            //         }
            //     };
            
            //     var response = "";
            //     var post_req = https.request(options, function(post_res) {
            //         post_res.on('data', function (chunk) {
            //             response += chunk;
            //         });
                
            //         post_res.on('end', function(){
            //           // response = JSON.parse(response)
            //                     // console.log('txnToken:', response);
            //             console.log('Response: ', response);
            //             // logger.info(JSON.stringify(response))
    
            //             // res.writeHead(200, { 'Content-Type': 'text/html' })
            //             //         res.write(`<html>
            //             //             <head>
            //             //                 <title>Show Payment Page</title>
            //             //             </head>
            //             //             <body>
            //             //                 <center>
            //             //                     <h1>Please do not refresh this page...</h1>
            //             //                 </center>
            //             //                 <form method="post" action="https://securegw-stage.paytm.in/theia/processTransaction" name="paytm">
            //             //                     <table border="1">
            //             //                         <tbody>
            //             //                             <input type="hidden" name="MID" value="${config.PAYTM_MERCHANT_ID}">
            //             //                                 <input type="hidden" name="ORDER_ID" value="${orderId}">
            //             //                                 <input type="hidden" name="CHECKSUMHASH" value="${response.body.txnToken}">
            //             //                      </tbody>
            //             //                   </table>
            //             //                                 <script type="text/javascript"> document.paytm.submit(); </script>
            //             //                </form>
            //             //             </body>
            //             //          </html>`)
            //             //         res.end()
            //             res.json({
            //               status: true,
            //               message: "Order created successfully",
            //               data: order_details,
            //               // checksum: checksum,
            //               response:  JSON.parse(response)
            //             });
            //         });
            //     });
            
            //     post_req.write(post_data);
            //     post_req.end();
            // });
              
            //   // res.json({
            //   //   status: true,
            //   //   message: "Order created successfully",
            //   //   data: order_details,
            //   //   // checksum: checksum,
            //   //   // response: response
            //   // });
            // }
    
            // // if(payment_mode == "online"){
            // //   var params = {};
            // //   params['MID'] = config.PAYTM_MERCHANT_ID;
            // //   params['WEBSITE'] = "WEBSTAGING";
            // //   params['CHANNEL_ID'] = 'WAP';
            // //   params['INDUSTRY_TYPE_ID'] = 'Retail';
            // //   params['ORDER_ID'] = orderId;
            // //   params['CUST_ID'] = customerId.name;
            // //   params['TXN_AMOUNT'] = payable_amount;
            // //   params['CALLBACK_URL'] = 'http://localhost:5001/api/callback';
            // //   params['EMAIL'] = customerId.email;
            // //   params['MOBILE_NO'] = customerId.contact;
          
            // //     var paytmParams = {};
            // //   console.log("online")
            // //   paytmParams.body = {
            // //     requestType: "Payment",
            // //     mid: config.PAYTM_MERCHANT_ID,
            // //     websiteName: "WEBSTAGING",
            // //     orderId: orderId,
            // //     // callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${orderId}`,  'http://13.59.14.74:5001'
            // //     callbackUrl: "http://13.59.14.74:5001/api/callback",
            // //     txnAmount: {
            // //       value: payable_amount.toString(),
            // //       currency: "INR",
            // //     },
            // //     userInfo: {
            // //       custId: customerId._id,
            // //     },
            // //   };
            // //   checksum_lib.genchecksum(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr", function (err, checksum) {
            // //     console.log(params);
            // //     var txn_url = "https://securegw-stage.paytm.in/theia/processTransaction"; // for staging
            // //   //   var txn_url = "https://securegw.paytm.in/theia/processTransaction"; // for production
            // //     console.log("*********0000000000000  ");
            // //     console.log(checksum);
            // //     var form_fields = "";
            // //     for (var x in params) {
            // //       form_fields += "<input type='text' name='" + x + "' value='" + params[x] + "' >";
            // //     }
            // //     form_fields += "<input type='text' name='CHECKSUMHASH' value='" + checksum + "' >";
            // //     console.log("ffffffffffffffformfield");
            // //     console.log(form_fields);
            // //     res.writeHead(200, { 'Content-Type': 'text/html' });
            // //     res.write('<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' + txn_url + '" name="f1">' + form_fields + '</form><script type="text/javascript">document.f1.submit();</script></body></html>');
            // //     res.end();
                   
    
            // //     // res.json({
            // //     //   status: true,
            // //     //   message: "Order created successfully",
            // //     //   data: order_details,
            // //     //   // checksum: checksum,
            // //     //   // response: response
            // //     // });
            // //   });
            // // }
            // else {
            //   // console.log("else cod: ");
            //   const data = [];
            //   data["userId"] = userId;
            //   data["type"] = config.ORDER_RECEIVED;
            //   data["title"] = "ORDER RECEIVED";
            //   data['payment_status'] = payment_status;
            //   data["message"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂";
            //   data["order_id"] = orderId;
            //   NotificationController.sendNotification(data);
    
            //   const web = [];
            //   web["userId"] = userId;
            //   web["type"] = config.ORDER_RECEIVED;
            //   web["title"] = "NEW ORDER";
            //   web['payment_status'] = payment_status;
            //   web["body"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
            //   web["order_id"] = orderId;
            //   NotificationController.sendWebPushNotification(web);
    
            //   const emailData=[];
            //   emailData['userEmail']=userId.email;   // user assigned email
            //   emailData['order_id']=orderId;
            //   emailData['type'] = config.CREATE_ORDER;
            //   emailData['title']="ORDER RECEIVED";
            //   emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂';
            //   emailData['order_amount'] = order_amount;
            //   emailData['order_type'] = 'subscription';
            //   emailData['payment_status'] = payment_status;
            //   emailData['customerName']=customerId.name;
            //   emailData['customerContact']=customerId.contact;
            //   emailData['customerEmail']=customerId.email;     // customer email who is create order
            //   NotificationController.sendMail(emailData);
    
            //   name = "order"
            //   socketService.newOrderDetails(name);
    
            //   name = "subscription";
            //   socketService.newSubscriptionDetails(name);
    
            //   return res.json({
            //     status: true,
            //     message: "Order created successfully",
            //     data: order_details,
            //   });
            // }


// if(payment_mode == "online"){
        //   var params = {};
        //   params['MID'] = config.PAYTM_MERCHANT_ID;
        //   params['WEBSITE'] = "WEBSTAGING";
        //   params['CHANNEL_ID'] = 'WAP';
        //   params['INDUSTRY_TYPE_ID'] = 'Retail';
        //   params['ORDER_ID'] = orderId;
        //   params['CUST_ID'] = customerId.name;
        //   params['TXN_AMOUNT'] = payable_amount;
        //   params['CALLBACK_URL'] = 'http://localhost:5001/api/callback';
        //   params['EMAIL'] = customerId.email;
        //   params['MOBILE_NO'] = customerId.contact;
      
        //     var paytmParams = {};
        //   console.log("online")
        //   paytmParams.body = {
        //     requestType: "Payment",
        //     mid: config.PAYTM_MERCHANT_ID,
        //     websiteName: "WEBSTAGING",
        //     orderId: orderId,
        //     // callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${orderId}`,  'http://13.59.14.74:5001'
        //     callbackUrl: "http://13.59.14.74:5001/api/callback",
        //     txnAmount: {
        //       value: payable_amount.toString(),
        //       currency: "INR",
        //     },
        //     userInfo: {
        //       custId: customerId._id,
        //     },
        //   };
        //   checksum_lib.genchecksum(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr", function (err, checksum) {
        //     console.log(params);
        //     var txn_url = "https://securegw-stage.paytm.in/theia/processTransaction"; // for staging
        //   //   var txn_url = "https://securegw.paytm.in/theia/processTransaction"; // for production
        //     console.log("*********0000000000000  ");
        //     console.log(checksum);
        //     var form_fields = "";
        //     for (var x in params) {
        //       form_fields += "<input type='text' name='" + x + "' value='" + params[x] + "' >";
        //     }
        //     form_fields += "<input type='text' name='CHECKSUMHASH' value='" + checksum + "' >";
        //     console.log("ffffffffffffffformfield");
        //     console.log(form_fields);
        //     res.writeHead(200, { 'Content-Type': 'text/html' });
        //     res.write('<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' + txn_url + '" name="f1">' + form_fields + '</form><script type="text/javascript">document.f1.submit();</script></body></html>');
        //     res.end();
               

        //     // res.json({
        //     //   status: true,
        //     //   message: "Order created successfully",
        //     //   data: order_details,
        //     //   // checksum: checksum,
        //     //   // response: response
        //     // });
        //   });
        // }


        // if(payment_mode == "online"){
        //   var params = {};
        //   params['MID'] = config.PAYTM_MERCHANT_ID;
        //   params['WEBSITE'] = "WEBSTAGING";
        //   params['CHANNEL_ID'] = 'WAP';
        //   params['INDUSTRY_TYPE_ID'] = 'Retail';
        //   params['ORDER_ID'] = orderId;
        //   params['CUST_ID'] = customerId.name;
        //   params['TXN_AMOUNT'] = payable_amount;
        //   params['CALLBACK_URL'] = 'http://localhost:5001/api/callback';
        //   params['EMAIL'] = customerId.email;
        //   params['MOBILE_NO'] = customerId.contact;
      
        //     var paytmParams = {};
        //   console.log("online")
        //   paytmParams.body = {
        //     requestType: "Payment",
        //     mid: config.PAYTM_MERCHANT_ID,
        //     websiteName: "WEBSTAGING",
        //     orderId: orderId,
        //     // callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${orderId}`,  'http://13.59.14.74:5001'
        //     callbackUrl: "http://13.59.14.74:5001/api/callback",
        //     txnAmount: {
        //       value: payable_amount.toString(),
        //       currency: "INR",
        //     },
        //     userInfo: {
        //       custId: customerId._id,
        //     },
        //   };
        //   checksum_lib.genchecksum(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr", function (err, checksum) {
        //     console.log(params);
        //     var txn_url = "https://securegw-stage.paytm.in/theia/processTransaction"; // for staging
        //   //   var txn_url = "https://securegw.paytm.in/theia/processTransaction"; // for production
        //     console.log("*********0000000000000  ");
        //     console.log(checksum);
        //     var form_fields = "";
        //     for (var x in params) {
        //       form_fields += "<input type='text' name='" + x + "' value='" + params[x] + "' >";
        //     }
        //     form_fields += "<input type='text' name='CHECKSUMHASH' value='" + checksum + "' >";
        //     console.log("ffffffffffffffformfield");
        //     console.log(form_fields);
        //     res.writeHead(200, { 'Content-Type': 'text/html' });
        //     res.write('<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' + txn_url + '" name="f1">' + form_fields + '</form><script type="text/javascript">document.f1.submit();</script></body></html>');
        //     res.end();
               

        //     // res.json({
        //     //   status: true,
        //     //   message: "Order created successfully",
        //     //   data: order_details,
        //     //   // checksum: checksum,
        //     //   // response: response
        //     // });
        //   });
        // }

        // 
      //   let newImageUploaded =[];
      // if (req.file == undefined){
      //   return res.json({
      //     status: false,
      //     message: "atleast one image is required",
      //     data: [],
      //   });
      // }else{
      //       var timestamp = Math.floor(new Date().getTime() / 1000);
      //       var randomNumber = Math.floor(1000 + Math.random() * 9000);
      //       customfilename =  req.file.filename; 
      //       let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
      //       var thumbFilePath=__basedir+'/resources/adhoc/thumb/'+ thumbfilename;
      //       var fileTempPath ='../resources/adhoc/origin/'+customfilename;
      //       var fileBuffer = filestream.readFileSync(req.file.path);

      //       let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
      //               background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

      //       var fileRelativePath = '/resources/adhoc/origin/'+ customfilename;
      //       var thumbfileRelativePath = '/resources/adhoc/thumb/'+ thumbfilename;
      //       let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
      //       newImageUploaded.push(newImageObject);
      //       const serviceitem = new ServiceItem({
      //         name,
      //         status,
      //         type,
      //         description,
      //         object_id,
      //         unit_price,
      //         mrp,
      //         sale,
      //         brand,
      //         rating,
      //         sequence_number,
      //         variation: variationChanged,
      //         colors: JSON.parse(colors),
      //         serviceList: serviceListArray,
      //         category: JSON.parse(category),
      //         company: JSON.parse(company),
      //         images: newImageUploaded
      //       });
      //       const result = await serviceitem.save();
      //       // console.log(result);
      //       return res.json({
      //         status: true,
      //         message: "Item ADD Successfully",
      //         data: result,
      //       });
      // }

      if (req.file == undefined){
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }else{
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  req.file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/category/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/category/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(req.file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/category/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/category/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
            const add_category = new Category({
              name, 
              service_number, 
              logo_image: newImageUploaded, 
              type, 
              status, 
              sequence_number,
            });
            const result = await add_category.save();
            // console.log(result);
            // return res.json({
            //   status: true,
            //   message: "Category Added Successfully",
            //   data: result,
            // });
      } 

      if (req.file == undefined){
        // imgUrl = 'NaN';
        return res.json({
          status: false,
          message: "atleast one image is required",
          data: [],
        });
      }else{
            var timestamp = Math.floor(new Date().getTime() / 1000);
            var randomNumber = Math.floor(1000 + Math.random() * 9000);
            customfilename =  req.file.filename; 
            let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
            var thumbFilePath=__basedir+'/resources/company/thumb/'+ thumbfilename;
            var fileTempPath ='../resources/company/origin/'+customfilename;
            var fileBuffer = filestream.readFileSync(req.file.path);

            let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                    background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

            var fileRelativePath = '/resources/company/origin/'+ customfilename;
            var thumbfileRelativePath = '/resources/company/thumb/'+ thumbfilename;
            let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
            newImageUploaded.push(newImageObject);
            
            const add_company = new Company({
              name, 
              logo_image: newImageUploaded, 
              type, 
              status,
              description, 
              sequence_number, 
              service_number,
            });
      
            const result = await add_company.save();
            // console.log(result);
            return res.json({
              status: true,
              message: "Company Added Successfully",
              data: result,
            });
      } 

      if(req.file){
        var timestamp = Math.floor(new Date().getTime() / 1000);
        var randomNumber = Math.floor(1000 + Math.random() * 9000);
        customfilename =  req.file.filename; 
        let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
        var thumbFilePath=__basedir+'/resources/company/thumb/'+ thumbfilename;
        var fileTempPath ='../resources/company/origin/'+customfilename;
        var fileBuffer = filestream.readFileSync(req.file.path);

        let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
                background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

        var fileRelativePath = '/resources/company/origin/'+ customfilename;
        var thumbfileRelativePath = '/resources/company/thumb/'+ thumbfilename;
        let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
        newImageUploaded.push(newImageObject);
  } else {
    console.log("else no file ", JSON.parse(existing_image))
    newImageUploaded.push(JSON.parse(existing_image));
  }

  const update_company = await Company.findByIdAndUpdate({ _id: filterId },
    {
      $set: {
        logo_image: newImageUploaded,
        name,
        type,
        description,
        sequence_number,
        status,
        service_number,
      },
    },
  );
  let result = await update_company.save();
  return res.json({
    status: true,
    message: "successfully updated adhoc company",
    data: result,
  });

      // let newImageUploaded =[];
      // if (req.file == undefined){
      //   let newImageObject = {'imgUrl':uploadedUrl};
      //       newImageUploaded.push(newImageObject);
      // }else{
      //       var timestamp = Math.floor(new Date().getTime() / 1000);
      //       var randomNumber = Math.floor(1000 + Math.random() * 9000);
      //       customfilename =  req.file.filename; 
      //       let thumbfilename =  'thumb_' + timestamp + randomNumber +'.webp';
      //       var thumbFilePath=__basedir+'/resources/adhoc/thumb/'+ thumbfilename;
      //       var fileTempPath ='../resources/adhoc/origin/'+customfilename;
      //       var fileBuffer = filestream.readFileSync(req.file.path);

      //       let thumbFileUpload = await sharp(fileBuffer).resize({fit: sharp.fit.contain,width:260,height:160,
      //               background:{r: 255, g: 255, b: 255, alpha: 1}}).webp().toFile(thumbFilePath);    

      //       var fileRelativePath = '/resources/adhoc/origin/'+ customfilename;
      //       var thumbfileRelativePath = '/resources/adhoc/thumb/'+ thumbfilename;
      //       let newImageObject = {'imgUrl':fileRelativePath,'thumbUrl':thumbfileRelativePath};
      //       newImageUploaded.push(newImageObject);
      // }


        if(payment_mode == 'online'){

          const data = [];
          data["userId"] = userId;
          data["type"] = config.CREATE_ORDER;
          data["title"] = "WELCOME ON BOARD";
          data["payment_status"]=payment_status;
          data["usermail"] = customerId.email;
          data["message"] ="For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
          data["order_id"] = orderId;
          NotificationController.sendNotification(data);
 
           const web = [];
           web["title"] = "NEW ORDER";
           web["body"] ="For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
           NotificationController.sendWebPushNotification(web);
           
          const emailData=[];
          emailData['userEmail']=userId.email;
          emailData['order_id']=orderId;
          emailData['type'] = config.CREATE_ORDER;
          emailData['title']="WELCOME ON BOARD";
          emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
          emailData['order_amount'] = order_amount;
          emailData['order_type'] = 'product';
           emailData['payment_status'] = payment_status;
           emailData['customerName']=customerId.name;
           emailData['customerContact']=customerId.contact;
           emailData['customerEmail']=customerId.email;
          NotificationController.sendMail(emailData);
       }

// /////////////

//   Test API FOR delete order not used 
// async testOrdersSetIsDelete(req, res, next) {
//   // Test API : Not in use of Admin and APP
//   console.log('function | Get New All  Orders');
//   try {
//     let orderId = [];
    
     
//     //  let count = await User.countDocuments();
//     // let customers = await Customer.find({});
//     // let count = await Orders.countDocuments({$and : [
//     //   {order_type: "product: 0, service: 0, package: 0, subscription: 0"}, 
//     //   {customer_address:""},
//     //   {customer_id: ""}
//     // ]});
//     // const orders = await Orders.find({$and : [
//     //   {order_type: "product: 0, service: 0, package: 0, subscription: 0"}, 
//     //   {customer_address:""},
//     //   {customer_id: ""}
//     // ]});
    
//     // orders.map(async(d)=> {
//     //   // console.log(d._id);
//     //   orderId.push(d._id);
//     //   let orderss = await Orders.findOneAndDelete({_id: d._id});
//     // })

    
//     // let count = await Orders.find({"customer_id._id": "627e273642b67e5ec9e6411d"}).countDocuments();
//     // let orders = await Orders.find({"customer_id._id": "627e273642b67e5ec9e6411d"});
//     // orders.map(async(d)=> {
//     //   console.log(d._id);
//     //   orderId.push(d._id);
//     //   let orders = await Orders.findOneAndDelete({_id: d._id});
//     // })

//     // let subId = [];
//     // let count = await Subscription.find({"user_id": "6272072acda968045e2b6d9d"}).countDocuments();
//     // let subs = await Subscription.find({"user_id": "627e273642b67e5ec9e6411d"});
//     // subs.map(async(d)=> {
//     //   console.log(d._id);
//     //   orderId.push(d._id);
//     //   let subss = await Subscription.findOneAndDelete({_id: d._id});
//     // })

//     // orderId.map(async(d)=> {
//     //   console.log(d);
//     //   const orderItem = await OrderItems.findOneAndDelete({order_id: d }).sort("-createdAt");
//     //   // console.log("*** ",orderItem);
//     // })

//     // let notification = await Notification.find({"user_id": "627e273642b67e5ec9e6411b"});
//     // notification.map(async(d)=> {
//     //   console.log("+++++++++++++++")
//     //   console.log(d._id);
//     //   orderId.push(d._id);
//     //   let not = await Notification.findOneAndDelete({_id: d._id});
//     // })

//     // const orders = await Orders.find({});
//     // orders.map(async(o)=> {
//     //   // console.log("order type: ", o.order_type);
//     //   let order_id = o._id;
//     //   let order_typess = o.order_type;
//     //   let order_type_json;
//     //   if(order_typess=='subscription'){
//     //     // console.log("sub:::",order_typess);
//     //     order_type_json = {
//     //       "product" : 0,
//     //       "service" : 0,
//     //       "package" : 0,
//     //       "subscription" : 1
//     //     }
//     //     // console.log("**sub: ", order_type_json);
//     //   }else{
//     //   //   const myArray = order_typess.split(",");
//     //   // // console.log("my ", myArray[1]);
//     //   // const productSplit = myArray[0].split(":");
//     //   // // console.log("pro: ", productSplit[0], " val: ", productSplit[1]);
//     //   // const serviceSplit = myArray[1].split(":");
//     //   // // console.log("ser: ", serviceSplit);
//     //   // const packageSplit = myArray[2].split(":");
//     //   // // console.log("pa: ", packageSplit);
//     //   // const subSplit = myArray[3].split(":");
//     //     // console.log("sub: ", subSplit[0], " val: ", subSplit[1]);
//     //     order_type_json = {
//     //       "product" : order_typess.split(",")[0].split(":")[1],
//     //       "service" : order_typess.split(",")[1].split(":")[1],
//     //       "package" : order_typess.split(",")[2].split(":")[1],
//     //       "subscription" : order_typess.split(",")[3].split(":")[1]
//     //     }
//     //     // console.log("order_type_json: ***", order_type_json);
//     //     // if(productSplit[0]=='product'){
//     //     //   order_type_json = {
//     //     //     "product" : productSplit[1],
//     //     //     "service" : 0,
//     //     //     "package" : 0,
//     //     //     "subscription" : 1
//     //     //   }
//     //     // }else if(serviceSplit[0]=='service'){
//     //     //   // 
//     //     // }else if(packageSplit[0]=='package'){
//     //     //   // 
//     //     // }else if(subSplit[0]=='subscription'){
//     //     //   // 
//     //     // }
      

//     //   }
//     //   console.log("order_type_json: ***", order_type_json);
//     //   // let updateOrders = await Orders.findOneAndUpdate({"_id":order_id}, {$set: {order_type_json:order_type_json}});
//     //   console.log("before end loopp ");
//     // })
//     // const users= await User.find({});
//     // let count = 0;
//     // users.map(async(u)=> {
//     //   // console.log("role****  ", u.role);
//     //   if(u.role === "customer"){
//     //     // console.log("role****  ", u);
//     //     const customers = await Customer.find({name: u.name});
//     //     const countCus = await Customer.find({name: u.name}).countDocuments();
//     //     if(countCus == 0){
//     //       console.log("*****", );
//     //     }
//     //     // console.log('countCustomer ', countCus);
//     //     // console.log('***********', customers);
//     //     count++;
//     //   }

      
//     // })
//     // let count = await Orders.find({is_deleted: {$eq: null}}).countDocuments();
//     // const orders = await Orders.find({is_deleted: {$eq: null}});
//     // orders.map(async(o) => {
//     //   let orderId= o._id;
//     //   console.log(orderId);
//     //   let order = await Orders.findOneAndUpdate({ _id: orderId }, {$set: {"is_deleted": "NO"}});
//     // });

//     // let count = await Subscription.find({close_subscription: {$eq: null}}).countDocuments();
//     // const sub = await Subscription.find({close_subscription: {$eq: null}});
//     // sub.map(async(s) => {
//     //   let subId= s._id;
//     //   // console.log(subId);
//     //   let subs = await Subscription.findOneAndUpdate({ _id: subId }, {$set: {"close_subscription": "OPEN"}});
//     // });

//     // console.log("count ***", count);
//     // console.log("outside loopp ");
//     return res.json({
//       status: true,
//       message: "all Your Orders",
//       // count,
//       // userId,
//       // fcmToken,
//       // allUser,
//       // orderId,
//       // orders,
//       // users,
//       // sub
//     });
   
//     console.log("End Looping");
//   } catch (err) {
//     console.log(err)
//     return next(err);
//   }
// },



/////////////////////
// async verifySignaturePaytm(req, res, next){
//   let callbackResponse = ''

//           req.on('error', (err) => {
//               console.error(err.stack)
//           }).on('data', (chunk) => {
//             console.log("start callback fun...");
//               callbackResponse += chunk;
//           }).on('end', () => {
//             console.log("........................")
//             // console.log(JSON.parse(callbackResponse));
//               // let data = qs.parse(callbackResponse)
//               console.log("*********data... ", data);

//               data = JSON.parse(JSON.stringify(data))

//               const paytmChecksum = data.CHECKSUMHASH
              
//               var isVerifySignature = PaytmChecksum.verifySignature(data, "2qUztfELxUToIbLr", paytmChecksum)
//               if (isVerifySignature) {
//                   console.log("Checksum Matched");

//                   var paytmParams = {};

//                   paytmParams.body = {
//                       "mid": config.PAYTM_MERCHANT_ID,
//                       "orderId": data.ORDERID,
//                   };

//                   PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr").then(function (checksum) {
//                       paytmParams.head = {
//                           "signature": checksum
//                       };

//                       var post_data = JSON.stringify(paytmParams);

//                       var options = {

//                           /* for Staging */
//                           hostname: 'securegw-stage.paytm.in',

//                           /* for Production */
//                           // hostname: 'securegw.paytm.in',

//                           port: 443,
//                           path: '/v3/order/status',
//                           method: 'POST',
//                           headers: {
//                               'Content-Type': 'application/json',
//                               'Content-Length': post_data.length
//                           }
//                       };

//                       // Set up the request
//                       var response = "";
//                       var post_req = https.request(options, function (post_res) {
//                           post_res.on('data', function (chunk) {
//                               response += chunk;
//                           });

//                           post_res.on('end', function () {
                            
//                               console.log('Response: ', response);
                              
//                               res.write(response)
//                               res.end()
//                           });
//                       });

//                       // post the data
//                       post_req.write(post_data);
//                       post_req.end();
//                   });
//               } else {
//                   console.log("Checksum Mismatched");
//               }
//           })
// }


// /////////

var paytmParams = {};
          console.log("online")
          paytmParams.body = {
            requestType: "Payment",
            mid: config.PAYTM_MERCHANT_ID,
            websiteName: "WEBSTAGING",
            orderId: newOrderId,
            // callbackUrl: "http://13.59.14.74:5001/api/callback",
            callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
            txnAmount: {
              value: payable_amount,
              currency: "INR",
            },
            userInfo: {
              custId: customerId._id,
            },
          };


          logger.info(typeof JSON.stringify(paytmParams.body));

          console.log("paytmParams.body: ", JSON.stringify(paytmParams.body));
          
          // Make sure the credential that you use for generating the checksum must be same as the data you send to the app, 
          // else you will get an “Invalid checksum Error”.
          PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr").then(function(checksum){
            
            console.log("checksum...", JSON.stringify(checksum));
            console.log("*****");
            paytmParams.head = {
              "signature"    : checksum
            };
        
            var post_data = JSON.stringify(paytmParams);
            console.log("***post_data****", post_data);
            console.log("-----------------------******");
            var options = {
        
                /* for Staging */
                hostname: 'securegw-stage.paytm.in',
        
                /* for Production */
                // hostname: 'securegw.paytm.in',
        
                port: 443,
                path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': post_data.length
                }
            };
        
            var response = "";
            var post_req = https.request(options, function(post_res) {
                post_res.on('data', function (chunk) {
                    response += chunk;
                });
            
                post_res.on('end', function(){
                    console.log('Response: ', response);
                    const data = [];
                    data["userId"] = userId;
                    data["type"] = config.CREATE_ORDER;
                    data["title"] = "WELCOME ON BOARD";
                    data['payment_status'] = payment_status;
                    data["message"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
                    data["order_id"] = orderId;
                    NotificationController.sendNotification(data);
          
                    const web = [];
                    web["userId"] = userId;
                    web["type"] = config.CREATE_ORDER;
                    web["title"] = "NEW ORDER";
                    web['payment_status'] = payment_status;
                    web["body"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
                    web["order_id"] = orderId;
                    NotificationController.sendWebPushNotification(web);
          
                    const emailData=[];
                    emailData['userEmail']=userId.email;
                    emailData['type'] = config.CREATE_ORDER;
                    emailData['title']="WELCOME ON BOARD";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_id']=orderId;
                    emailData['order_amount'] = order_amount;
                    emailData['order_type'] = 'subscription';
                    emailData['payment_status'] = payment_status;
                    emailData['customerName']=customerId.name;
                    emailData['customerContact']=customerId.contact;
                    emailData['customerEmail']=customerId.email;
                    NotificationController.sendMail(emailData);
          
                    name = "order"
                    socketService.newOrderDetails(name);
          
                    name = "subscription";
                    socketService.newSubscriptionDetails(name);
                    res.json({
                      status: true,
                      message: "Order created successfully",
                      data: order_details,
                      response:  JSON.parse(response)
                    });
                });
            });
        
            post_req.write(post_data);
            post_req.end();
          });

          var userCar = {
            customer_id: customerId._id,
            car_model: car_model,
            color: color,
            registration_number: registration_number,
            insurance_exp_date: insurance_exp_date,
            pollution_exp_date: pollution_exp_date,
            service_due_date: null,
            service_due_km: null,
            km_driven: null,
            tire_rotation_due_kms: null,
            image_path: "",
            status: "active",
            object_id: "jkdcsd",
            created_by: customerId._id,
          };
          if (myCar) {
            //console.log("found");
            //return next(CustomErrorHandler.notFound());
            //Object.assign(userCar,myCar);
            userCar = {
              customer_id: customerId._id,
              car_model: myCar.car_model,
              color: myCar.color,
              registration_number: myCar.registration_number,
              insurance_exp_date: myCar.insurance_exp_date,
              pollution_exp_date: myCar.pollution_exp_date,
              service_due_date: myCar.service_due_date,
              service_due_km: myCar.service_due_km,
              km_driven: myCar.km_driven,
              tire_rotation_due_kms: myCar.tire_rotation_due_kms,
              image_path: "",
              status: "active",
              object_id: "jkdcsd",
              created_by: customerId._id,
            };
            //console.log(userCar)
          } else {
            const customer_cars = new CustomerCars(userCar);
            const customer_car = customer_cars.save();
            Object.assign(userCar, customer_car);
          }
          userCarId = myCar._id;
          
          // var paytmParams = {};
        // console.log("online")
        // paytmParams.body = {
        //   requestType: "Payment",
        //   mid: config.PAYTM_MERCHANT_ID,
        //   websiteName: "WEBSTAGING",
        //   orderId: newOrderId,
        //   // callbackUrl: "http://13.59.14.74:5001/api/callback",
        //   callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
        //   txnAmount: {
        //     value: payable_amount,
        //     currency: "INR",
        //   },
        //   userInfo: {
        //     custId: customerId._id,
        //   },
        // };
        // logger.info(typeof JSON.stringify(paytmParams.body));
        // console.log("paytmParams.body: ", JSON.stringify(paytmParams.body));
        // PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr").then(function(checksum){
          
        //   console.log("checksum...", JSON.stringify(checksum));
        //   console.log("*****");
        //   paytmParams.head = {
        //     "signature"    : checksum
        //   };
      
        //   var post_data = JSON.stringify(paytmParams);
        //   console.log("***post_data****", post_data);
        //   console.log("-----------------------******");
        //   var options = {
      
        //       /* for Staging */
        //       hostname: 'securegw-stage.paytm.in',
      
        //       /* for Production */
        //       // hostname: 'securegw.paytm.in',
      
        //       port: 443,
        //       path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
        //       method: 'POST',
        //       headers: {
        //           'Content-Type': 'application/json',
        //           'Content-Length': post_data.length
        //       }
        //   };
      
        //   var response = "";
        //   var post_req = https.request(options, function(post_res) {
        //       post_res.on('data', function (chunk) {
        //           response += chunk;
        //       });
          
        //       post_res.on('end', function(){
        //           console.log('Response: ', response);
        //           const data = [];
        //           data["userId"] = userId;
        //           data["type"] = config.CREATE_ORDER;
        //           data["title"] = "WELCOME ON BOARD";
        //           data["payment_status"]=payment_status;
        //           data["usermail"] = customerId.email;
        //           data["message"] ="For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        //           data["order_id"] = orderId;
        //           NotificationController.sendNotification(data);
         
        //            const web = [];
        //            web["title"] = "NEW ORDER";
        //            web["body"] ="For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        //            NotificationController.sendWebPushNotification(web);
                   
        //           const emailData=[];
        //           emailData['userEmail']=userId.email;
        //           emailData['order_id']=orderId;
        //           emailData['type'] = config.CREATE_ORDER;
        //           emailData['title']="WELCOME ON BOARD";
        //           emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
        //           emailData['order_amount'] = order_amount;
        //           emailData['order_type'] = 'product';
        //            emailData['payment_status'] = payment_status;
        //            emailData['customerName']=customerId.name;
        //            emailData['customerContact']=customerId.contact;
        //            emailData['customerEmail']=customerId.email;
        //           NotificationController.sendMail(emailData);

        //           let name;
        //           name = "order"
        //           socketService.newOrderDetails(name);
        
        //           name = "subscription";
        //           socketService.newSubscriptionDetails(name);
        //           res.json({
        //             status: true,
        //             message: "Order created successfully",
        //             data: order_details,
        //             response:  JSON.parse(response)
        //           });
        //       });
        //   });
      
        //   post_req.write(post_data);
        //   post_req.end();
        // });

        // var paytmParams = {};
      //     console.log("online")
      //     paytmParams.body = {
      //       requestType: "Payment",
      //       mid: config.PAYTM_MERCHANT_ID,
      //       websiteName: "WEBSTAGING",
      //       orderId: newOrderId,
      //       // callbackUrl: "http://13.59.14.74:5001/api/callback",
      //       callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
      //       txnAmount: {
      //         value: price,
      //         currency: "INR",
      //       },
      //       userInfo: {
      //         custId: customer_id.name,
      //       },
      //     };
      //   PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr").then(function(checksum){

      //       paytmParams.head = {
      //         "signature"    : checksum
      //       };
        
      //       var post_data = JSON.stringify(paytmParams);
      //       console.log("***post_data****", post_data);
      //       console.log("-----------------------******");
      //       var options = {
        
      //           /* for Staging */
      //           hostname: 'securegw-stage.paytm.in',
        
      //           /* for Production */
      //           // hostname: 'securegw.paytm.in',
        
      //           port: 443,
      //           path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
      //           method: 'POST',
      //           headers: {
      //               'Content-Type': 'application/json',
      //               'Content-Length': post_data.length
      //           }
      //       };
        
      //       var response = "";
      //       var post_req = https.request(options, function(post_res) {
      //           post_res.on('data', function (chunk) {
      //               response += chunk;
      //           });
            
      //           post_res.on('end', function(){
      //               console.log('Response: ', response);
      //               res.json({
      //                 status: true,
      //                 message: "Data saved successfully",
      //                 data: result,
      //                 response:  JSON.parse(response)
      //               });
      //           });
      //       });
        
      //       post_req.write(post_data);
      //       post_req.end();
      //   });
      // console.log(result);
  // /////////////////
  // async upadatePaytmTransaction(req, res, next){
  //   const {orderId, customerId, payable_amount, txnToken} = req.body;
  //   var paytmParams = {};

  //   paytmParams.body = {
  //       "txnAmount"    : {
  //           "value"    : payable_amount,
  //           "currency" : "INR",
  //       },
  //       "userInfo"     : {
  //           "custId"   : customerId,
  //       },
  //   };
    
  //   PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUToIbLr").then(function(checksum){
    
  //       paytmParams.head = {
  //           "txnToken"     : txnToken,
  //           "signature"    : checksum
  //       };
  //       var post_data = JSON.stringify(paytmParams);
    
  //       var options = {
    
  //           /* for Staging */
  //           hostname: 'securegw-stage.paytm.in',
    
  //           /* for Production */
  //           // hostname: 'securegw.paytm.in',
    
  //           port: 443,
  //           path   : `/theia/api/v1/updateTransactionDetail?mid=${config.PAYTM_MERCHANT_ID}&orderId=${orderId}`,
  //           method : 'POST',
  //           headers: {
  //               'Content-Type': 'application/json',
  //               'Content-Length': post_data.length
  //           }
  //       };
    
  //       var response = "";
  //       var post_req = https.request(options, function(post_res) {
  //           post_res.on('data', function (chunk) {
  //               response += chunk;
  //           });
    
  //           post_res.on('end', function(){
  //               console.log('Response:*** ', response);
  //               res.json({
  //                 status: true,
  //                 message: "Order created successfully",
  //                 response:  JSON.parse(response)
  //               });
  //           });
  //       });
    
  //       post_req.write(post_data);
  //       post_req.end();
  //   });
  // },

  // async orderPaymentCancel(req, res, next){
  //   const orderId = req.params.id;
  //   var paytmParams = {};
  //   paytmParams["paytmOrderIds"] = [orderId, orderId];
    
  //   var post_data = JSON.stringify(paytmParams);

  //   PaytmChecksum.generateSignature(post_data, "2qUztfELxUToIbLr").then(function(checksum){
    
  //       var x_mid      = config.PAYTM_MERCHANT_ID;
  //       var x_checksum = checksum;
    
  //       var options = {
    
  //           /* for Staging */
  //           hostname: 'staging-dashboard.paytm.com',
    
  //           /* for Production */
  //           // hostname: 'dashboard.paytm.com',
    
  //           path: '/bpay/api/v1/disburse/order/cancel',
  //           port: 443,
  //           method: 'POST',
  //           headers: {
  //               'Content-Type': 'application/json',
  //               'x-mid': x_mid,
  //               'x-checksum': x_checksum,
  //               'Content-Length': post_data.length
  //           }
  //       };
    
  //       var response = "";
  //       var post_req = https.request(options, function(post_res) {
  //           post_res.on('data', function (chunk) {
  //               response += chunk;
  //           });
  //           post_res.on('end', function(){
  //               console.log('Response: ', response);
  //           });
  //       });
    
  //       post_req.write(post_data);
  //       post_req.end();
  //   });
  // },