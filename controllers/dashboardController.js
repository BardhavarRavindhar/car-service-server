const fs = require('fs');
const path = require('path')
const PDFDocument = require('pdfkit');
var moment = require('moment');
const config = require("../config");

const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");
const ExcelJS = require('exceljs');
const invoiceController = require('./invoiceController');
const User = models.User;
const Order = models.Orders;
const CarBrand = require("../models/car_brands");
const Customers = models.Customer;
const OrderItems = models.OrderItems;
const Subscriptions = models.Subscription;
const CustomerAddress = models.CustomerAddress;
const Orders = models.Orders;
const CustomerCars = models.CustomerCars;
const CarModel = require("../models/car_model");
const NotificationController = require("./notificationController")
const logger = require('../logger');

const dashboardController = {
    // API to get count of table data
    async totalOrders(req, res, next) {
        try{
            let totalOrders = await Order.aggregate( [
                // {$project : { 
                //        month : {$month : "$createdAt"}, 
                //        year : {$year :  "$createdAt"}
                //    }}, 
                //  {$group : { 
                //         _id : {month : "$month" ,year : "$year" },  
                //         count: { $sum: 1 } 
                //  }}
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            
            res.json({
                status: true,
                message: "Stats Sent Successfully", data:totalOrders 
            }); 
        }catch(err){
            console.log(err);
            return next(err);
        } 
    },
    async totalSubscriptions(req, res, next){
        try{
            let totalSubscriptions = await Subscriptions.aggregate( [
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            res.json({
                status: true,
                message: "Stats Sent Successfully", data:totalSubscriptions 
            });
        }catch(err){
            return next(err);
        }
    },
    async dashboardGraphDataYearly(req, res, next){
        try{
            let totalSubscriptions = await Subscriptions.aggregate( [
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : 1 } }
            ]);

            let totalOrders = await Order.aggregate( [
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : 1 } }
            ]);

            let totalCustomers = await Customers.aggregate( [
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : 1 } }
            ]);

            let responseObject = {
                'totalCustomers': totalCustomers,
                'totalOrder': totalOrders,
                'totalSubscriptions': totalSubscriptions,
            };
            res.json({
                status: true,
                message: "Stats Sent Successfully", data:responseObject 
            });
        }catch(err){
            return next(err);
        }
    },

    async dashboardGraphData(req, res, next){
        try{
            let totalOrderYearly = await Order.aggregate( [
              {
                $match: {is_deleted : {$ne: "YES"}}
              },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let totalOrderMonthly = await Order.aggregate( [
              {
                $match: {is_deleted : {$ne: "YES"}}
              },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let totalOrderWeekly = await Order.aggregate( [
              {
                $match: {is_deleted : {$ne: "YES"}}
              },
                  {
                    $group: {
                      _id: {
                        "week": {
                          $week: {
                            date: "$createdAt"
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
                      "_id": "$_id.week",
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
                { $sort : { "_id" : -1 } }
            ]);
            let totalOrderDaily = await Order.aggregate( [
              {
                $match: {is_deleted : {$ne: "YES"}}
              },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m-%d"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let totalOrderCount = await Order.find({is_deleted : {$ne: "YES"}}).countDocuments();

            let subscriptionsYearly = await Subscriptions.aggregate( [
              {
                $match: {"close_subscription": {$ne: "CLOSE"}}
              },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let subscriptionsMonthly = await Subscriptions.aggregate( [
              {
                $match: {"close_subscription": {$ne: "CLOSE"}}
              },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let subscriptionsWeekly = await Subscriptions.aggregate( [
                {
                    $match: {"close_subscription": {$ne: "CLOSE"}}
                },
                {
                    $group: {
                      _id: {
                        "week": {
                          $week: {
                            date: "$createdAt"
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
                      "_id": "$_id.week",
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
                { $sort : { "_id" : -1 } }
            ]);
            let subscriptionsDaily = await Subscriptions.aggregate( [
                {
                    $match: {"close_subscription": {$ne: "CLOSE"}}
                },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m-%d"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let totalSubscriptionsCount = await Subscriptions.find({"close_subscription": {$ne: "CLOSE"}}).countDocuments();
            
            var currentDate = new Date();
            var dueDate =  new Date(new Date().setDate(new Date().getDate() + 5));
            dueDate = new Date(new Date(dueDate).toISOString());
            let dueSubscriptionsYearly = await Subscriptions.aggregate( [
                {
                    $match: {
                        $and : [
                            // {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
                            {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(23, 59, 59))]}},
                            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                            {"close_subscription": {$ne: "CLOSE"}}
                        ]
                    }
                },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let dueSubscriptionsMonthly = await Subscriptions.aggregate( [
                {
                    $match: {
                        $and : [
                            // {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
                            {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(23, 59, 59))]}},
                            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                            {"close_subscription": {$ne: "CLOSE"}}
                        ]
                    }
                },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let dueSubscriptionsWeekly = await Subscriptions.aggregate( [
                {
                    $match: {
                        $and : [
                            // {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
                            {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(23, 59, 59))]}},
                            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                            {"close_subscription": {$ne: "CLOSE"}}
                        ]
                    }
                },
                {
                    $group: {
                      _id: {
                        "week": {
                          $week: {
                            date: "$createdAt"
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
                      "_id": "$_id.week",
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
                { $sort : { "_id" : -1 } }
            ]);
            let dueSubscriptionsDaily = await Subscriptions.aggregate( [
                {
                    $match: {
                        $and : [
                            // {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
                            {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(23, 59, 59))]}},
                            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                            {"close_subscription": {$ne: "CLOSE"}}
                        ]
                    }
                },
                {
                    $group: {
                      _id: {
                        $dateToString: {
                          "date": "$createdAt",
                          "format": "%Y-%m-%d"
                        }
                      },
                      Count: {
                        $sum: 1
                      },
                    }
                },
                { $sort : { "_id" : -1 } }
            ]);
            let totalDueSubscriptionsCount = await Subscriptions.find({
              $and : [
                // {$expr: {$gte: [{ $arrayElemAt: ["$date.end_date", -1] },  new Date(new Date(currentDate).setHours(00, 00, 00))]}},
                {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(dueDate).setHours(23, 59, 59))]}},
                { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                {"close_subscription": {$ne: "CLOSE"}}
              ]
            }).countDocuments();

            let totalOrders = {
                'yearly': totalOrderYearly,
                'monthly': totalOrderMonthly,
                'weekly': totalOrderWeekly,
                'daily' : totalOrderDaily,
                'TotalCount':totalOrderCount
            };
            let totalSubscriptions = {
                'yearly': subscriptionsYearly,
                'monthly': subscriptionsMonthly,
                'weekly': subscriptionsWeekly,
                'daily' : subscriptionsDaily,
                'TotalCount':totalSubscriptionsCount
            };
            let totalDueSubscriptions = {
                'yearly': dueSubscriptionsYearly,
                'monthly': dueSubscriptionsMonthly,
                'weekly': dueSubscriptionsWeekly,
                'daily' : dueSubscriptionsDaily,
                'TotalCount':totalDueSubscriptionsCount
            };
            res.json({
                status: true,
                message: "Stats Sent Successfully", 
                orders:totalOrders,
                subscriptions :  totalSubscriptions,
                dueSubscription : totalDueSubscriptions
            });
        }catch(err){
            return next(err);
        }
    },
    
    async dashboardStats(req, res) {
        console.log('stats api');
        try {
            const totalOrders = await Order.find({is_deleted : {$ne: "YES"}}).countDocuments();
            const doneOrders = await Order.countDocuments({ order_status: { $eq: 'Done' } });
            const runningOrder = await Order.countDocuments({ order_status: { $in: ['Pending', 'Received'] } });
            const totalCustomers = await Customers.countDocuments();
            const totalBrands = await CarBrand.countDocuments();
            const totalCleaner = await User.countDocuments({ role: { $eq: "Cleaner" } });
            const totalModels = await CarModel.countDocuments();
            const totalCustomerCars = await CustomerCars.countDocuments();
            // var datetime = new Date().toJSON().slice(0, 10).split('-').reverse().join('-');
            // var thirtyDaysInTheFuture = new Date(new Date().setDate(new Date().getDate() + 5)).toJSON().slice(0, 10).split('-').reverse().join('-');

            // const subscriptionEnding = await Subscriptions.countDocuments({ "date.end_date": { $lte: thirtyDaysInTheFuture, $gte: datetime } });

            var dateToday = new Date();
            dateToday = moment(dateToday).format("DD-MM-YYYY");
            var fiveDaysInTheFuture = new Date(new Date().setDate(new Date().getDate() + 5));
            fiveDaysInTheFuture = moment(fiveDaysInTheFuture).format("DD-MM-YYYY");
            console.log('fiveDaysInTheFuture:', fiveDaysInTheFuture);
            // const cus = await Subscriptions.find({ "date.end_date": { $lte: fiveDaysInTheFuture, $gte: dateToday } }).populate('user_id').populate('user_car_id');
            const subscriptionPaymentDue = await Subscriptions.countDocuments({
                $and: [
                    { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, dateToday] } },
                    { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                    {"close_subscription": {$ne: "CLOSE"}},
                ]
            });
            console.log('dateToday:', dateToday);
            const upcomingSubscriptionDueInFiveDays = await Subscriptions.countDocuments({
                $and: [
                    { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, dateToday] } },
                    { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, fiveDaysInTheFuture] } },
                    { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                    {"close_subscription": {$ne: "CLOSE"}},
                ]
            });
            console.log('upcomingSubscriptionDueInFiveDays:', upcomingSubscriptionDueInFiveDays);
            const totalSubscriptions = await Subscriptions.find({"close_subscription": {$ne: "CLOSE"}}).countDocuments();

            let responseObject = {
                'totalCleaner': totalCleaner,
                'completedOrders': doneOrders,
                'runningOrder': runningOrder,
                'totalCustomers': totalCustomers,
                'totalBrands': totalBrands,
                'totalModels': totalModels,
                'totalCustomerCars': totalCustomerCars,
                'totalOrder': totalOrders,
                'totalSubscriptions': totalSubscriptions,
                'subscriptionPaymentDue': 0,
                'upcomingSubscriptionDue': 0
            };
            res.json({
                status: true,
                message: "Stats Sent Successfully", data: responseObject
            });
        } catch (err) {
            return (err);
        }
    },

    async pdfGenerator(req, res) {
        try {
            const filename = new Date().toISOString().slice(0, 10);
            const pdfPath = path.join('data', 'pdf', filename + '.pdf')
            const pdfDoc = new PDFDocument()

            res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '.pdf" ')
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Content-Type', 'application/pdf')
            res.status(201)
            pdfDoc.pipe(fs.createWriteStream(pdfPath));
            // let response = await pdfDoc.pipe(res);

            // var dateToday = new Date();
            // dateToday = moment(dateToday, "DD-MM-YYYY").toISOString();
            // var tenDaysInTheFuture = new Date(new Date().setDate(new Date().getDate() + 10));
            // tenDaysInTheFuture = moment(tenDaysInTheFuture, "DD-MM-YYYY").toISOString();

            // console.log("current date : ", dateToday);
            // console.log("future date : ", tenDaysInTheFuture);
            // const content = await Subscriptions.find({ "date.end_date": { $lte: tenDaysInTheFuture, $gte: dateToday } });
            const content = await Customers.find();

            pdfDoc.text(content)
            pdfDoc.end();
            
        }
        catch (err) {
          console.log(err);
            return res.json({ message: 'An error occured in process' , data: err});
        }
    },

    async renewSubscription(req, res, next) {
        try {
          logger.info('renew subscription started');
            const subscriptionId = req.body._id;
            const status = req.body.status;
            const plans_type = req.body.plans_type;
            const pay_amount = req.body.payable_amount;
            const orderAmount = req.body.order_amount
            // var start_date = new Date();
            var currentDate = new Date();

            

            // start_date = moment(start_date).format("DD-MM-YYYY");
            // start_date = moment(start_date, "DD-MM-YYYY").toISOString();
            const lastElem = await Subscriptions.find({ '_id': subscriptionId }, { 'date': { $slice: ["$date", -1] }, },);
            const subDetails = await Subscriptions.find({ '_id': subscriptionId },);
            console.log(lastElem,"lastelem");
            var lastOrderItem = (lastElem[0].date[0].order_id);

            console.log(lastOrderItem,"lastOrderItem");

            logger.info('after finding subscription');

            let end_date = lastElem[0].date[0].end_date;
            let start_new_date = moment(end_date, "DD-MM-YYYY").add(1, "days");
            start_new_date = new Date(new Date(start_new_date).toISOString());

            var duration;

            if(plans_type){
              switch (plans_type) {
                case "monthly":
                  duration = config.MONTHLY
                    break;
        
                case "quarterly":
                  duration = config.QUARTERLY
                    break;
        
                case "half_yearly":
                  duration = config.HALF_YEARLY
                    break;
        
                case "annually":
                  duration = config.ANNUALLY
                    break;
        
                default:
                  duration = config.MONTHLY
                    break;
            }
            } else {
              duration = parseInt(subDetails[0].item_name.valid_for);
            }

            
            let expiryDate = moment(end_date, "DD-MM-YYYY").add(duration, "days");
          expiryDate = new Date(new Date(expiryDate).toISOString());

          console.log(start_new_date, "dates", expiryDate);
          logger.info('after date initialize ');

          let payment = "";
          if(status == "TXN_SUCCESS"){
            payment = "Done"
          } else {
            payment = "Pending"
          }

            const prevOrder = await Orders.find({ '_id': lastOrderItem });
            console.log(prevOrder,"prevOrder")

            let {
                customer_id,
                customer_car_id,
                customer_car_no,
                customer_address,
                user_id,
                order_amount,
                payment_mode,
                payment_status,
                coupon_code,
                total_discount,
                tax_amount,
                wallet_amount,
                payable_amount,
                order_status,
                locality_id,
                object_id,
                gst_percentage,

            } = prevOrder[0];
            var order_item_type =
                'product: ' +
                0 +
                ', service: ' +
                0 +
                ', package: ' +
                0 +
                ', subscription: ' +
                1

                let order_type_json = {
                  "product" : 0,
                  "service" : 0,
                  "package" : 0,
                  "subscription" : 1
                }

                logger.info('before order save ');

            const newOrder = new Orders({
                object_id,
                customer_id,
                customer_car_id,
                customer_car_no,
                user_id,
                order_type: order_item_type,
                order_type_json,
                order_amount : orderAmount ? orderAmount : order_amount,
                coupon_code,
                total_discount,
                tax_amount,
                wallet_amount,
                payable_amount : pay_amount ? pay_amount : payable_amount,
                payment_mode,
                gst_percentage,
                order_status,
                payment_status : status == "TXN_SUCCESS" ? "Done" : payment_status,
                customer_address,
                customer_locality_id: locality_id,
            });
            const ord = await newOrder.save();

            var newOrder_id = newOrder._id;

            const prev_order_item = await OrderItems.find({
                $and: [
                    { 'order_id': lastOrderItem },
                    { 'subscription_id': subscriptionId }
                ]
            });


            let {
                item_type,
                subscription_id,
                item_id,
                item_name,
                quantity,
                unit_price,
                discount_per,
                tax_id,
                tax_percent,
                total_amount,
            } = prev_order_item[0];

            let new_order_item = new OrderItems({
                order_id: newOrder_id,
                subscription_id,
                item_type,
                item_id,
                item_name,
                quantity,
                unit_price: orderAmount ? orderAmount : order_amount,
                discount_per,
                start_date: start_new_date,
                tax_id,
                tax_percent,
                total_amount,
            });
            const ordItm = await new_order_item.save()

            logger.info('after order save ');


            // var duration = parseInt(subDetails[0].item_name.valid_for);

            // var end_date = new Date(new Date().setDate(new Date().getDate() + duration));
            // end_date = moment(end_date, "DD-MM-YYYY").toISOString();



            logger.info('before update subscription ');

            let updatedSubscription = await Subscriptions.findOneAndUpdate({ _id: subscriptionId },
                {
                    $inc: { 'renewal_count': 1 },
                    $push: {
                        date: {
                            quantity: lastElem[0].date[0].quantity,
                            unit_price: lastElem[0].date[0].unit_price,
                            discount_per: lastElem[0].date[0].discount_per,
                            tax_id: lastElem[0].date[0].tax_id,
                            tax_percent: lastElem[0].date[0].tax_percent,
                            total_amount: (lastElem[0].date[0].quantity * lastElem[0].date[0].unit_price),
                            start_date : start_new_date,
                            end_date : expiryDate,
                            payment_date: currentDate,
                            order_id: newOrder_id,
                        }
                    }
                })

                logger.info('before email sent ');
                
                const emailData=[];
                if(updatedSubscription){
                  
                  emailData['order_id']=newOrder_id;
                  emailData['type'] = config.CREATE_ORDER;
                  emailData['title']="WELCOME ON BOARD";
                    emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
                    emailData['order_amount'] = payable_amount;
                    emailData['order_type'] = 'Renew Subscription';
                    emailData['payment_status'] = payment;
                    emailData['customerName']=customer_id.name;
                    emailData['customerContact']=customer_id.contact;
                    emailData['customerEmail']=customer_id.email;
                    emailData['gst_percentage']=gst_percentage;
                    emailData['check']="Custom";
                    // NotificationController.sendMail(emailData);
                  }
                  
                  logger.info('after email sent ');

                  console.log(newOrder_id,"newOrder_id");

                  res.json({ status: true, data : {newOrder_id}, message: "Renewed!" });
        } catch (err) {
            console.log(err);
            res.json(err);
          }
    },
    async getAllCleaner(req, res, next) {
        try {
            const cus = await User.find({ role: { $eq: "Cleaner" } });

            // console.log(cus);
            var workbook = new ExcelJS.Workbook();
            var worksheet = workbook.addWorksheet('My Sheet');
            worksheet.columns = [
                { header: 'Cleaner Name', key: 'cleaner_name', width: 32 },
                { header: 'Contact', key: 'contact', width: 32 },
                { header: 'Email', key: 'email', width: 32 },
                { header: 'Address', key: 'address', width: 32 }
            ];

            for (var i = 0; i < cus.length; i++) {
                if (cus[i].status == "Active")
                    worksheet.addRow({ cleaner_name: cus[i].name, contact: cus[i].contact, email: cus[i].email, address: cus[i].address }).alignment = { vertical: 'top', horizontal: 'left' };
            }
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
    async getSubscriptionExcel(req, res, next) {
        // Get All subscriptions into excel
        let localityId = req.params.id;
        try {
          if(localityId){
            const customerAddress = await CustomerAddress.find({locality_id: localityId});
            let cus = [];
            let customerId;
            let promises = [];
            // console.log("cus len", customerAddress.length);
            for(let c=0;c<customerAddress.length;c++){
              customerId = customerAddress[c].customer_id;
              const query = {
                  $and : [
                    {user_id: customerId},
                    {"close_subscription": {$ne : "CLOSE"}}
                  ]
              };
              let subscription = await Subscriptions.findOne(query).populate('user_id').populate('user_car_id').sort({'createdAt': -1});
              if(subscription){
                cus.push(subscription);
              }
            }
            await Promise.all(promises);
            // console.log(cus.length);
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
                const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);
                if (cus[i].user_id != null) {
                    worksheet.addRow({ 
                        customer_name: cus[i].user_id.name,
                        contact: cus[i].user_id.contact,
                        email: cus[i].user_id.email,
                        car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'',
                        renew_count: cus[i].renewal_count,
                        strd: lastElem[0].date[0].start_date,
                        endd: lastElem[0].date[0].end_date 
                    }).alignment = { vertical: 'top', horizontal: 'left' };
                }
            }
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader("Content-Disposition", "attachment; filename=" + "Report.xlsx");
            workbook.xlsx.write(res)
                .then(function (data) {
                    res.end();
                    console.log('File write done........');
                });
          }else{
            const cus = await Subscriptions.find({"close_subscription": {$ne: "CLOSE"}}).populate('user_id').populate('user_car_id');

            // console.log(cus.length);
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
                const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);
                if (cus[i].user_id != null) {
                    worksheet.addRow({ 
                        customer_name: cus[i].user_id.name,
                        contact: cus[i].user_id.contact,
                        email: cus[i].user_id.email,
                        car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'',
                        renew_count: cus[i].renewal_count,
                        strd: lastElem[0].date[0].start_date,
                        endd: lastElem[0].date[0].end_date 
                    }).alignment = { vertical: 'top', horizontal: 'left' };
                }
            }
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader("Content-Disposition", "attachment; filename=" + "Report.xlsx");
            workbook.xlsx.write(res)
                .then(function (data) {
                    res.end();
                    console.log('File write done........');
                });
          }
        }
        catch (err) {
            return next(err);
        }
    },


    async getDueSubscriptionExcel(req, res, next) {
        console.log('Download due subscription excel');
        // get subscription whose expiry date has been expired and payment status is pending and 
        // the upcoming subscription going to be expired in next five days
        let localityId = req.params.id;
        try {
          if(localityId){
            
            // console.log(localityId);
            const customerAddress = await CustomerAddress.find({locality_id: localityId});
            let cus = [];
            let customerId;
            let promises = [];
            var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
            let expiryDate = new Date(new Date(upcomingDueDate).toISOString());
            // console.log("cus len", customerAddress.length);
            for(let c=0;c<customerAddress.length;c++){
              customerId = customerAddress[c].customer_id;
              const query = {
                $and : [
                  {$expr: {$eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"]}},
                  {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, expiryDate]}},
                  {user_id: customerId},
                  {"close_subscription": {$ne : "CLOSE"}}
                ]
              };
              let subscription = await Subscriptions.findOne(query).populate('user_id').populate('user_car_id').sort('-createdAt');
              if(subscription){
                cus.push(subscription);
              }
            }
            await Promise.all(promises);
            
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
                // console.log('cus.length',cus.length);
                const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);
                    var currentDate =moment(dateToday);
                    var upcomingSubscriptionDueDate = upcomingDueDate;
                    var lastSubscriptionEndDate = moment(lastElem[0].date[0].end_date);
                    var days = lastSubscriptionEndDate.diff(currentDate, 'days');
                    if (lastElem[0].date[0].payment_status == 'Pending' && 0 > days) {
                        worksheet.addRow({ customer_name: cus[i].user_id.name, contact: cus[i].user_id.contact, email: cus[i].user_id.email, car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'', renew_count: cus[i].renewal_count, strd: lastElem[0].date[0].start_date, endd: lastElem[0].date[0].end_date }).alignment = { vertical: 'top', horizontal: 'left' };
                    } else if(lastElem[0].date[0].payment_status == 'Pending' && days>=1 && days<=5) {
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
          }else{
            var dateToday = new Date();
            dateToday = moment(dateToday).toISOString();
            var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
            upcomingDueDate = moment(upcomingDueDate, "DD-MM-YYYY").toISOString();
            // console.log("up..", upcomingDueDate);
            // const cus = await Subscriptions.find({ "date.end_date": { $lte: fiveDaysInTheFuture, $gte: dateToday } }).populate('user_id').populate('user_car_id');
            // const cus = await Subscriptions.find({ "date.end_date": { $lte: fiveDaysInTheFuture, $gte: dateToday } }).populate('user_id').populate('user_car_id');
            // const query = {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, upcomingDueDate]}};
            const cus = await Subscriptions.find({
                $and: [
                    // { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, dateToday] } },
                    // {$expr: {$lte: [{ $arrayElemAt: ["$date.end_date", -1] }, upcomingDueDate]}},
                    { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } },
                    {"close_subscription": {$ne: "CLOSE"}}
                ]
            }).populate('user_id').populate('user_car_id');
            // console.log("data:",cus);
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
                // console.log('cus.length',cus.length);
                const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);
                    var currentDate =moment(dateToday);
                    var upcomingSubscriptionDueDate = upcomingDueDate;
                    var lastSubscriptionEndDate = moment(lastElem[0].date[0].end_date);
                    // console.log("current .. ", currentDate);
                    // console.log("upcomming: ", upcomingSubscriptionDueDate);
                    // console.log("last : ",lastSubscriptionEndDate);
                    // console.log("cond. ", lastSubscriptionEndDate > currentDate);
                    // console.log("payment : ", lastElem[0].date[0].payment_status);
                    var days = lastSubscriptionEndDate.diff(currentDate, 'days');
                    // var upDays = lastSubscriptionEndDate.diff(upcomingSubscriptionDueDate, 'days');
                    console.log("days", days);
                    console.log("5 cond .. ", 5<= days >= 1);
                    if (lastElem[0].date[0].payment_status == 'Pending' && 0 > days) {
                        // past subscriptions with payment status pending
                        // console.log("If : end date :", lastElem[0].date[0].end_date);
                        worksheet.addRow({ customer_name: cus[i].user_id.name, contact: cus[i].user_id.contact, email: cus[i].user_id.email, car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'', renew_count: cus[i].renewal_count, strd: lastElem[0].date[0].start_date, endd: lastElem[0].date[0].end_date }).alignment = { vertical: 'top', horizontal: 'left' };
                    } else if(lastElem[0].date[0].payment_status == 'Pending' && days>=1 && days<=5) {
                        // when expiry date of subscription is less than the upcoming dueDate and payment status is pending
                        // console.log("else if -- end date :", lastElem[0].date[0].end_date);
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
        }
        catch (err) {
            return next(err);
        }
    },
    async getExpiredSubscription(req, res, next) {
        try {
            var dateToday = new Date();
            dateToday = moment(dateToday, "DD-MM-YYYY").toISOString();
            var tenDaysInTheFuture = new Date(new Date().setDate(new Date().getDate() + 30));
            tenDaysInTheFuture = moment(tenDaysInTheFuture, "DD-MM-YYYY").toISOString();

            const cus = await Subscriptions.find({"close_subscription": {$ne: "CLOSE"}}).populate('user_id').populate('user_car_id');

            //console.log(cus);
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
                const lastElem = await Subscriptions.find({ '_id': cus[i]._id }, { 'date': { $slice: ["$date", -1] }, },);

                // console.log(lastElem[0].date[0].end_date)
                // console.log(tenDaysInTheFuture)
                // console.log(lastElem[0].date[0].end_date < tenDaysInTheFuture);

                if (lastElem[0].date[0].end_date < tenDaysInTheFuture && cus[i].user_id != null && lastElem[0].date[0].payment_status == "Pending")
                    worksheet.addRow({ customer_name: cus[i].user_id.name, contact: cus[i].user_id.contact, email: cus[i].user_id.email, car_no: cus[i].user_car_id != null ? cus[i].user_car_id.registration_number:'', renew_count: cus[i].renewal_count, strd: lastElem[0].date[0].start_date, endd: lastElem[0].date[0].end_date }).alignment = { vertical: 'top', horizontal: 'left' };
            }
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

}
module.exports = dashboardController;