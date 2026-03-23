
const mongoose = require('mongoose');
const http = require('http');
const https = require('https');
const fetch = require('node-fetch');
// import fetch from "node-fetch";

// const fs = require('fs');
const logger = require('../logger');
// const qs = require('query-string');
// const schedule = require('node-schedule');
const config = require("../config");
// const mongodb = require('mongodb');
const CustomErrorHandler = require('../services/CustomErrorHandler');
const models = require('../models');
const CarModel = require("../models/car_model");
const Orders = models.Orders;
const OrderItems = models.OrderItems;
const Subscription = models.Subscription;
const Addon = models.Addon;
const CustomerCars = models.CustomerCars;
const CustomerAddress = models.CustomerAddress;
const Customer = models.Customer;
const User = models.User;
const Package = models.Package;
const Notification = require("../models/notification");
var socketService = require('../socket/sockets');
var moment = require('moment');
const ExcelJS = require('exceljs');
const NotificationController = require("./notificationController")



const checksum_lib = require('../Paytm/checksum');

const invoiceController = require('./invoiceController');

const gst_percentage = 18;


const PaytmChecksum = require("paytmchecksum");
const orderController = {
  async createOrder(req, res, next) {
    const customerId = req.body.customer_id;
    let {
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
      // customer_name,
      // customer_contact,
    } = req.body;
    let orderItems = req.body.itemList;
    console.log("itemList");
    // console.log(orderItems);
    let orderItemsTypeCount = [];
    orderItemsTypeCount[0] = 0;
    orderItemsTypeCount[1] = 0;
    orderItemsTypeCount[2] = 0;
    orderItemsTypeCount[3] = 0;
    orderItemsTypeCount[4] = 0;
    if (orderItems && orderItems.length > 0) {
      for (let i = 0; i < orderItems.length; i++) {
        if (orderItems[i].item_type == "Product") {
          orderItemsTypeCount[0]++;
        } else if (orderItems[i].item_type == "service") {
          orderItemsTypeCount[1]++;
        } else if (orderItems[i].item_type == "one_time") {
          orderItemsTypeCount[2]++;
        } else if (orderItems[i].item_type == "subscription") {
          orderItemsTypeCount[3]++;
        } else if (orderItems[i].item_type == "Adhoc") {
          orderItemsTypeCount[4]++;
        }
      }
    }

    let order_type =
      "product: " +
      orderItemsTypeCount[0] +
      ", service: " +
      orderItemsTypeCount[1] +
      ", package: " +
      orderItemsTypeCount[2] +
      ", subscription: " +
      orderItemsTypeCount[3] +
      ", adhoc: " +
      orderItemsTypeCount[4];
    console.log("order_type: ", order_type);
    let order_object_id = "hdgddhddghd";
    let order_type_json = {
      "product": orderItemsTypeCount[0],
      "service": orderItemsTypeCount[1],
      "package": orderItemsTypeCount[2],
      "subscription": orderItemsTypeCount[3],
      "adhoc": orderItemsTypeCount[4],
    }
    const order = new Orders({
      object_id: order_object_id,
      customer_id: customerId,
      customer_car_id,
      customer_car_no,
      user_id,
      order_type: order_type,
      order_type_json,
      order_amount,
      coupon_code,
      total_discount,
      tax_amount,
      wallet_amount,
      payable_amount,
      payment_mode,
      order_status,
      payment_status,
      customer_address,
      customer_locality_id: customer_address.locality_id,
      gst_percentage: gst_percentage,
      gst_value: Math.round((payable_amount * 18) / 100),
      // customer_name,
      // customer_contact,
      // created_by: customerId,
    });
    let order_details = await order.save();

    let all_order_items = [];
    let all_subscriptions = [];
    let updated_subscriptions = [];
    let updatedSubscriptionsList = req.body.updateSubscriptions;
    if (updatedSubscriptionsList && updatedSubscriptionsList.length > 0) {
      console.log("inside update******************************************************************************");
      for (let j = 0; j < req.body.updateSubscriptions.length; j++) {
        const subscriptionId = req.body.updateSubscriptions[j]._id;
        let {
          object_id,
          user_id,
          user_car_id,
          subscription_type,
          date,
          item_id,
          item_name,
          quantity,
          unit_price,
          discount_per,
          tax_id,
          tax_percent,
          total_amount,
          renewal_count,
        } = req.body.updateSubscriptions[j];

        let dates = [];
        for (let i = 0; i < date.length; i++) {
          dates.push(date[i]);
        }

        renewal_count = renewal_count + 1;
        let currentDate = new Date();
        console.log("currentDate", currentDate);
        let dateAfter = new Date();
        dateAfter.setDate(dateAfter.getDate() + 30);
        console.log("dateAfter", dateAfter);
        let renewed_date = {
          start_date: currentDate,
          end_date: dateAfter,
          payment_date: currentDate,
          order_id: order_details._id,
        };

        dates.push(renewed_date);

        let order_item = new OrderItems({
          order_id: order_details._id,
          item_type: "subscription",
          item_id,
          item_name,
          quantity,
          unit_price,
          discount_per,
          start_date: renewed_date.start_date,
          tax_id,
          tax_percent,
          total_amount,
        });
        all_order_items.push(await order_item.save());

        let renewedSub = Subscription.findOneAndUpdate(
          { _id: subscriptionId },
          {
            object_id,
            user_id,
            user_car_id,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            tax_id,
            tax_percent,
            total_amount,
            subscription_type,
            renewal_count,
            date: dates,
            updated_by: user_id,
          }
        );
        updated_subscriptions.push(await renewedSub.exec());
      }
    }

    if (orderItems && orderItems.length > 0) {
      for (let i = 0; i < orderItems.length; i++) {
        let {
          subscription_id,
          item_type,
          item_id,
          item_name,
          quantity,
          unit_price,
          discount_per,
          tax_id,
          selected,
          tax_percent,
          total_amount,
          start_date,
        } = orderItems[i];
        let orderItemObjId = "dghdggffhsdgj";
        console.log("***********start_date******", start_date);
        let currentDate = new Date();
        let dateAfter = new Date();
        dateAfter.setDate(dateAfter.getDate() + 30);
        let subscriptionObjId = "nggffcgcgng";
        console.log("sub condition");
        let selected_vari = [];
        if (selected) {
          for (let i = 0; i < selected.length; i++) {
            selected_vari.push({ "name": selected[i] });
          }
        }
        if (item_type == "subscription") {
          let subscriptionDuration =
            item_name && item_name.valid_for ? item_name.valid_for : 1;
          subscriptionDuration = subscriptionDuration * quantity;
          let expiryDate = moment(start_date, "DD-MM-YYYY").add(subscriptionDuration, "days");
          expiryDate = new Date(new Date(expiryDate).toISOString());

          let start_new_date = moment(start_date, "DD-MM-YYYY").add(1, "days");
          start_new_date = new Date(new Date(start_new_date).toISOString());
          console.log("start_date : ", start_new_date);
          console.log("set expiryDate", expiryDate);
          if (subscription_id == null) {
            let itemSubscription = new Subscription({
              object_id: subscriptionObjId,
              user_id: customerId,
              user_car_id: customer_car_id._id,
              subscription_type: item_type,
              item_id,
              item_name,
              close_subscription: "OPEN",
              date: [
                {
                  quantity,
                  unit_price,
                  discount_per,
                  tax_id,
                  tax_percent,
                  total_amount,
                  start_date: start_new_date,
                  end_date: expiryDate,
                  payment_date: currentDate,
                  order_id: order_details._id,
                  payment_status,
                },
              ],
              created_by: customerId,
            });
            all_subscriptions.push(await itemSubscription.save());
            subscription_id = itemSubscription._id;
          } else {
            // update subscription
            let updateSubscription = await Subscription.findOneAndUpdate(
              { _id: subscription_id },
              {
                $inc: { renewal_count: 1 },
                $push: {
                  date: {
                    quantity,
                    unit_price,
                    discount_per,
                    tax_id,
                    tax_percent,
                    total_amount,
                    start_date: start_new_date,
                    end_date: expiryDate,
                    payment_date: currentDate,
                    order_id: order_details._id,
                    payment_status,

                  },
                },
              }
            );
          }

          console.log("if start_date...", start_date);
          let order_item = new OrderItems({
            order_id: order_details._id,
            object_id: orderItemObjId,
            subscription_id,
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            start_date: start_date,
            selected_variant: selected_vari,
            tax_id,
            tax_percent,
            total_amount,
          });
          all_order_items.push(await order_item.save());
        } else {
          console.log("else start_date...", start_date);
          let order_item = new OrderItems({
            order_id: order_details._id,
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            tax_id,
            tax_percent,
            selected_variant: selected_vari,
            total_amount,
            start_date,
          });
          all_order_items.push(await order_item.save());
        }
        //console.log(new Date());
      }
      if (payment_status == 'Done') {
        //  invoiceController.invoiceGen(req, res, next, order._id);
      }
    }
    const web = [];
    web["userId"] = user_id;
    web["type"] = config.CREATE_ORDER;
    web["title"] = "NEW ORDER";
    web['payment_status'] = payment_status;
    web["body"] = "For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
    web["order_id"] = order_details._id;
    // NotificationController.sendWebPushNotification(web);


    const emailData = [];

    emailData['order_id'] = order_details._id,
    emailData['type'] = config.CREATE_ORDER;
    emailData['title'] = "WELCOME ON BOARD";
    emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
    emailData['order_amount'] = payable_amount;
    emailData['order_type'] = 'Subscription';
    emailData['payment_status'] = payment_status;
    emailData['customerName'] = customerId.name;
    emailData['customerContact'] = customerId.contact;
    emailData['customerEmail'] = customerId.email;
    emailData['gst_percentage'] = gst_percentage;
    NotificationController.sendMail(emailData);


    try {
      let name = "order"
      socketService.newOrderDetails(name);

      return res.json({
        status: true,
        message: "Data saved successfully",
        data: {
          order_details: order_details,
          order_item_details: all_order_items,
          all_subscriptions: all_subscriptions,
          updated_subscriptions: updated_subscriptions,
        },
      });
    } catch (err) {
      res.json({
        status: true,
        message: err,
        data: err,
      });
    }
  },
  async appOrder(req, res, next) {
    console.log("inside");
    const customerId = req.body.customer_id;
    const registration_number = req.body.car_reg_no;
    const car_model = req.body.car_model;
    const locality_id = req.body.locality_id;
    const address = req.body.address;
    const address_name = req.body.address_name;
    const locality_name = req.body.locality_name;
    const tower = req.body.tower;
    const flat = req.body.flat;
    const order_amount = req.body.order_amount;
    const color = req.body.color;
    const payment_mode = req.body.payment_mode;
    const payment_status = req.body.payment_status;
    const interior_day = req.body.interior_day;
    const parking_number = req.body.parking_number;
    const interior_slot = req.body.interior_slot;
    const exterior_slot = req.body.exterior_slot;
    const coupon_code = req.body.coupon_code;
    const total_discount = req.body.total_discount;
    const tax_amount = req.body.tax_amount;
    const wallet_amount = req.body.wallet_amount;
    const payable_amount = req.body.payable_amount;
    const unit_price = req.body.unit_price;
    const service_date = req.body.service_date;
    const interior_start_time = req.body.interior_start_time;
    const userId = req.body.user_id;
    const items_name = req.body.items_name;
    const customer_car_no = req.body.customer_car_no;
    const insurance_exp_date = req.body.insurance_exp_date;
    const pollution_exp_date = req.body.pollution_exp_date;
    const service_due_date = req.body.service_due_date;
    const quantity = req.body.quantity;
    const gst_value = req.body.gst_value;
    const other_locality = req.body.other_locality;
    const razorpay_txn_id = req.body.txnId;
    const plans_type = req.body.plans_type;
    let orderId;
    let userCarId;
    let name;
    let newOrderId;

    try {
      const myCar = await CustomerCars.findOne({
        customer_id: customerId._id,
        registration_number: registration_number,
      });

      let filter = { customer_id: customerId._id, registration_number: registration_number };
      await CustomerCars.findOneAndUpdate(filter, { interior_slot, interior_day, parking_number });
      //const carModel = await CarModel.find({_id:car_model});
      //carObject.push(carModel)
      //console.log("myCar")

      var userCar = {
        customer_id: customerId._id,
        car_model: car_model,
        color: color,
        registration_number: registration_number,
        insurance_exp_date: insurance_exp_date,
        pollution_exp_date: pollution_exp_date,
        service_due_date: null,
        service_due_km: null,
        interior_day: interior_day,
        interior_slot: interior_slot,
        exterior_slot: exterior_slot,
        parking_number: parking_number,
        km_driven: null,
        tire_rotation_due_kms: null,
        image_path: "",
        status: "active",
        object_id: "jkdcsd",
        created_by: customerId._id,
      };
      // console.log("userCar");

      // console.log(userCar);

      //console.log(carModel)
      if (myCar) {
        // console.log(myCar);
        userCarId = myCar._id;
        // console.log("customer_car : 358");
        // console.log(myCar);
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
          interior_day: myCar.interior_day,
          parking_number: myCar.parking_number,
          interior_slot: myCar.interior_slot,
          exterior_slot: myCar.exterior_slot,
          km_driven: myCar.km_driven,
          tire_rotation_due_kms: myCar.tire_rotation_due_kms,
          image_path: "",
          status: "active",
          object_id: "jkdcsd",
          created_by: customerId._id,
        };
        //console.log(userCar)
      } else {
        //console.log(" Found")
        //userCar="";
        //userCar={};
        //userCar=myCar;
        //console.log(userCar)

        const customer_cars = new CustomerCars(userCar);

        const customer_car = await customer_cars.save();
        console.log("customer_car : 414");
        console.log(customer_car, "car*******");
        userCarId = customer_car._id;
        //userCar={};
        Object.assign(userCar, customer_car);
      }

      const customerAddress = await CustomerAddress.findOne({
        customer_id: customerId._id,
        locality_id: locality_id,
      });
      //console.log(customerAddress)
      var userAdd = {
        customer_id: customerId._id,
        address: address,
        address_name: address_name,
        locality_id: locality_id,
        locality_name: locality_name,
        tower: tower,
        flat: flat,
        status: "active",
        object_id: "jhhgjadgg",
        created_by: customerId._id,
        other_locality: other_locality,
      };
      if (customerAddress) {
        // console.log("Not found")
        //return next(CustomErrorHandler.notFound());
        Object.assign(userAdd, customerAddress);
      } else {
        //userAdd={};
        //console.log(customerAddress)
        const customer_address = new CustomerAddress(userAdd);
        const user_address = await customer_address.save();

        //userAdd={};
        console.log(customer_address, "customer*****")
        Object.assign(userAdd, user_address);
      }

      if (userCar && userAdd) {
        const order = new Orders({
          object_id: "jdchhk",
          order_id: 'ORDER_' + new Date().getTime(),
          customer_id: customerId,
          customer_car_id: userCar,
          customer_car_no,
          user_id: null,
          order_type: "subscription",
          order_type_json: { "subscription": 1 },
          order_amount: order_amount,
          coupon_code: 0,
          total_discount: 0,
          tax_amount: 0,
          wallet_amount: 0,
          gst_percentage: gst_percentage,
          gst_value: gst_value,
          payable_amount: payable_amount,
          unit_price: unit_price,
          payment_mode: payment_mode,
          order_status: "Pending",
          payment_status: payment_status,
          customer_address: userAdd,
          customer_locality_id: locality_id,
          razorpay_txn_id: razorpay_txn_id
          // customer_name,
          // customer_contact,
          // created_by: customerId,
        });
        let order_details = await order.save();
        console.log("*8order_details._id", order_details.order_id);
        orderId = order_details._id;
        newOrderId = order_details.order_id;
        console.log("***********", orderId);
        if (order_details) {
          //     let order_item = new OrderItems({
          //         order_id: order_details._id,
          //         item_type: 'subscription',
          //         item_id:"",
          //         item_name:items_name,
          //         quantity:1,
          //         unit_price:"250", //car type and selected car modal package--->prices
          //         discount_per:"",
          //         start_date: "",
          //         tax_id:"",
          //         tax_percent:"",
          //         total_amount:"100",
          //     });
          //     const all_items=await order_item.save()

          // }
          let unit_price = payable_amount;
          let total_amount = unit_price * quantity;
          let item_type = items_name.package_type;
          let start_date = new Date();
          var order_subscription_id;
          let subscriptionDuration;
          if(plans_type){
            switch (plans_type) {
              case "monthly":
                subscriptionDuration = config.MONTHLY
                  break;
      
              case "quarterly":
                subscriptionDuration = config.QUARTERLY
                  break;
      
              case "half_yearly":
                subscriptionDuration = config.HALF_YEARLY
                  break;
      
              case "annually":
                subscriptionDuration = config.ANNUALLY
                  break;
      
              default:
                subscriptionDuration = config.MONTHLY
                  break;
          }
          }else{
            subscriptionDuration =
            items_name && items_name.valid_for ? items_name.valid_for : 1;
            }
          
          console.log(subscriptionDuration,"subscriptionDuration");
          
          console.log("start : ", start_date);
          //subscriptionDuration = subscriptionDuration * quantity;
          let expiryDate = moment(start_date, "DD-MM-YYYY").add(
            subscriptionDuration,
            "days"
          );
          // console.log("expiryDate", expiryDate);
          const currentDate = new Date();
          console.log("curr date ", currentDate);
          if (item_type == "subscription" || item_type == 'one_time') {
            let quantity = 1;
            let package_id = items_name._id;

            const subscription = await Subscription.findOne({
              user_id: customerId._id,
              user_car_id: userCarId,
              "item_name._id": package_id,
            });

            if (subscription) {
              order_subscription_id = subscription._id;
              console.log("if");
              console.log(userCarId);
              let updateSubscription = await Subscription.findOneAndUpdate(
                { _id: subscription._id },
                {
                  $inc: { renewal_count: 1 },
                  $push: {
                    date: {
                      quantity,
                      unit_price,
                      user_car_id: userCarId,
                      discount_per: 0,
                      tax_id: null,
                      tax_percent: 0,
                      total_amount,
                      start_date: new Date(start_date),
                      end_date: new Date(expiryDate),
                      payment_date: currentDate,
                      order_id: order_details._id,
                      payment_status,
                      plans_type: plans_type,
                    },
                  },
                }
              );
            } else {
              console.log("else");
              console.log(userCarId);

              let itemSubscription = new Subscription({
                object_id: "subscriptionObjId",
                user_id: customerId._id,
                user_car_id: userCarId,
                subscription_type: item_type,
                item_id: null,
                item_name: items_name,
                close_subscription: "OPEN",
                date: [
                  {
                    quantity,
                    unit_price,
                    discount_per: 0,
                    tax_id: null,
                    tax_percent: 0,
                    total_amount,
                    start_date: start_date,
                    end_date: expiryDate,
                    payment_date: currentDate,
                    order_id: order_details._id,
                    payment_status,
                    plans_type: plans_type,
                  },
                ],
                created_by: customerId._id,
              });
              let save_subscriptions = await itemSubscription.save();

              order_subscription_id = itemSubscription._id;

              // New Subscription
              // if (save_subscriptions) {
              //   const emailData = [];
              //   emailData['userEmail'] = userId.email;
              //   emailData['type'] = config.CREATE_ORDER;
              //   emailData['title'] = "NEW SUBSCRIPTION";
              //   emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
              //   emailData['order_type'] = 'subscription';
              //   emailData['customerName'] = customerId.name;
              //   emailData['customerContact'] = customerId.contact;
              //   emailData['customerEmail'] = customerId.email;

              //   NotificationController.sendMail(emailData);
              // }
            }
              start_date = moment(start_date, "DD-MM-YYYY").toISOString();
              let order_item = new OrderItems({
                order_id: order_details._id,
                object_id: "orderItemObjId",
                subscription_id: order_subscription_id,
                item_type,
                item_id: null,
                item_name: items_name,
                quantity,
                unit_price: payable_amount,
                discount_per: 0,
                start_date: start_date,
                tax_id: null,
                tax_percent: 0,
                total_amount,
              });
              let orderItems = await order_item.save();
            // console.log("orderItems: ",orderItems );
          }
        }

        if (payment_status == "Done") {

          const data = [];
          data["userId"] = userId;
          data["type"] = config.CREATE_ORDER;
          data["title"] = "WELCOME ON BOARD";
          data['payment_status'] = payment_status;
          data["message"] = "For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
          data["order_id"] = orderId;
          NotificationController.sendNotification(data);

          const web = [];
          web["userId"] = userId;
          web["type"] = config.CREATE_ORDER;
          web["title"] = "NEW ORDER";
          web['payment_status'] = payment_status;
          web["body"] = "For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
          web["order_id"] = orderId;
          NotificationController.sendWebPushNotification(web);

          const emailData = [];
          emailData['userEmail'] = userId.email;
          emailData['type'] = config.CREATE_ORDER;
          emailData['title'] = "WELCOME ON BOARD";
          emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
          emailData['order_id'] = orderId;
          emailData['order_amount'] = order_amount;
          emailData['order_type'] = 'subscription';
          emailData['payment_status'] = payment_status;
          emailData['customerName'] = customerId.name;
          emailData['customerContact'] = customerId.contact;
          emailData['customerEmail'] = customerId.email;
          emailData['gst_percentage'] = gst_percentage;
          emailData['gst_value'] = gst_value;

          NotificationController.sendMail(emailData);

          name = "order"
          socketService.newOrderDetails(name);

          name = "subscription";
          socketService.newSubscriptionDetails(name);
          res.json({
            status: true,
            message: "Order created successfully",
            data: order_details,
            // response:  JSON.parse(response)
          });
        }
        else {
          // console.log("else cod: ");
          const data = [];
          data["userId"] = userId;
          data["type"] = config.ORDER_RECEIVED;
          data["title"] = "ORDER RECEIVED";
          data['payment_status'] = payment_status;
          data["message"] = "For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂";
          data["order_id"] = orderId;
          NotificationController.sendNotification(data);

          const web = [];
          web["userId"] = userId;
          web["type"] = config.ORDER_RECEIVED;
          web["title"] = "NEW ORDER";
          web['payment_status'] = payment_status;
          web["body"] = "For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
          web["order_id"] = orderId;
          NotificationController.sendWebPushNotification(web);

          const emailData = [];
          emailData['userEmail'] = userId.email;   // user assigned email
          emailData['order_id'] = orderId;
          emailData['type'] = config.CREATE_ORDER;
          emailData['title'] = "ORDER RECEIVED";
          emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂';
          emailData['order_amount'] = order_amount;
          emailData['order_type'] = 'subscription';
          emailData['payment_status'] = payment_status;
          emailData['customerName'] = customerId.name;
          emailData['customerContact'] = customerId.contact;
          emailData['customerEmail'] = customerId.email;     // customer email who is create order
          emailData['gst_percentage'] = gst_percentage;
          emailData['gst_value'] = gst_value;
          NotificationController.sendMail(emailData);

          name = "order"
          socketService.newOrderDetails(name);

          name = "subscription";
          socketService.newSubscriptionDetails(name);

          return res.json({
            status: true,
            message: "Order created successfully",
            data: order_details,
          });
        }

      }
    } catch (err) {
      console.log("error ", err);
      return next(err);
    }
  },


  // using for subscription/product/adhoc
  async orderOnlinePaytmTokenGenerate(req, res, next) {
    let { payable_amount, customer_id } = req.body;
    let newOrderId = 'ORDER_' + new Date().getTime();
    var paytmParams = {};
    console.log("online")
    paytmParams.body = {
      requestType: "Payment",
      mid: 'zFeQit15584382040284',
      websiteName: "WEBSTAGING",
      orderId: newOrderId,
      // callbackUrl: "http://13.59.14.74:5001/api/callback",
      // callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
      callbackUrl: `https://securegw.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
      txnAmount: {
        value: payable_amount,
        currency: "INR",
      },
      userInfo: {
        custId: customer_id._id,
      },
    };


    logger.info(typeof JSON.stringify(paytmParams.body));

    // console.log("paytmParams.body: ", JSON.stringify(paytmParams.body));

    // Make sure the credential that you use for generating the checksum must be same as the data you send to the app, 
    // else you will get an “Invalid checksum Error”.
    PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_KEY).then(function (checksum) {

      // console.log("checksum...", JSON.stringify(checksum));
      // console.log("*****");
      paytmParams.head = {
        "signature": checksum
      };

      var post_data = JSON.stringify(paytmParams);
      // console.log("***post_data****", post_data);
      // console.log("-----------------------******");
      var options = {

        /* for Staging */
        // hostname: 'securegw-stage.paytm.in',

        /* for Production */
        hostname: 'securegw.paytm.in',

        port: 443,
        path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': post_data.length
        }
      };

      var response = "";
      var post_req = https.request(options, function (post_res) {
        post_res.on('data', function (chunk) {
          response += chunk;
        });

        post_res.on('end', function () {
          console.log('Response: ', response);

          res.json({
            status: true,
            message: "Paytm Token Generated successfully",
            data: newOrderId,
            response: JSON.parse(response)
          });
        });
      });

      post_req.write(post_data);
      post_req.end();
    });
  },

  // using api in paytm (cod case)
  async paytmPaynowOrder(req, res, next) {
    try {
      let orderId = req.params.id;
      const order_details = await Orders.findOne({ _id: orderId });
      const payable_amount = order_details.payable_amount;
      let customerId = order_details.customer_id;
      let customerName = customerId.name;
      customerId = customerId._id;
      
      let newOrderId = 'ORDER_' + new Date().getTime();
      let updateOrder = await Orders.findByIdAndUpdate({ _id: orderId }, { $set: { order_id: newOrderId } });
      console.log("updateOrder ", updateOrder.order_id);

      let orders = await Orders.findOne({ _id: orderId });
      var paytmParams = {};
      console.log("online")
      paytmParams.body = {
        requestType: "Payment",
        mid: 'zFeQit15584382040284',
        websiteName: "WEBSTAGING",
        orderId: newOrderId,
        callbackUrl: `https://securegw.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
        txnAmount: {
          value: payable_amount,
          currency: "INR",
        },
        userInfo: {
          custId: customerId,
        },
      };

      logger.info(typeof JSON.stringify(paytmParams.body));

      // console.log("paytmParams.body: ", JSON.stringify(paytmParams.body));

      PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_KEY).then(function (checksum) {

        // console.log("checksum...", JSON.stringify(checksum));
        // console.log("*****");
        paytmParams.head = {
          "signature": checksum
        };

        var post_data = JSON.stringify(paytmParams);
        // console.log("***post_data****", post_data);
        // console.log("-----------------------******");
        var options = {

          /* for Staging */
          // hostname: 'securegw-stage.paytm.in',

          /* for Production */
          hostname: 'securegw.paytm.in',

          port: 443,
          path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': post_data.length
          }
        };

        var response = "";
        var post_req = https.request(options, function (post_res) {
          post_res.on('data', function (chunk) {
            response += chunk;
          });

          post_res.on('end', function () {
            // console.log('Response: ', response);

            res.json({
              status: true,
              message: "Order created successfully",
              data: orders,
              response: JSON.parse(response)
            });
          });
        });

        post_req.write(post_data);
        post_req.end();
      });
      // res.json({order_details});
    } catch (error) {
      console.log("error ", error);
      return next(error);
    }
  },
  // order product api from mobile
  async placeOrder(req, res, next) {
    const customerId = req.body.customer_id;
    const registration_number = req.body.car_reg_no;
    const car_model = req.body.car_model;
    const locality_id = req.body.locality_id;
    const address = req.body.address;
    const address_name = req.body.address_name;
    const locality_name = req.body.locality_name;
    const tower = req.body.tower;
    const order_amount = req.body.order_amount;
    const color = req.body.color;
    const payment_mode = req.body.payment_mode;
    const payment_status = req.body.payment_status;
    const coupon_code = req.body.coupon_code;
    const total_discount = req.body.total_discount;
    const total_amount = req.body.total_amount;
    const gst_value = req.body.gst_value;


    const interior_day = req.body.interior_day;
    const interior_slot = req.body.interior_slot;
    const exterior_slot = req.body.exterior_slot;
    const parking_number = req.body.parking_number;
    const tax_amount = req.body.tax_amount;
    const unit_price = req.body.unit_price;
    const payable_amount = req.body.payable_amount;
    const service_date = req.body.service_date;
    const interior_start_time = req.body.interior_start_time;
    const userId = req.body.user_id;
    const items_name = req.body.items_name;
    const customer_car_no = req.body.customer_car_no;
    const insurance_exp_date = req.body.insurance_exp_date;
    const pollution_exp_date = req.body.pollution_exp_date;
    const service_due_date = req.body.service_due_date;
    const other_locality = req.body.other_locality;
    const razorpay_txn_id = req.body.txnId;
    let orderId;
    let newOrderId;
    let order_details;
    // console.log("items_name: ", items_name);
    const quantity = req.body.quantity;
    try {
      const myCar = await CustomerCars.findOne({
        customer_id: customerId._id,
        registration_number: registration_number,
      });
      //const carModel = await CarModel.find({_id:car_model});
      //carObject.push(carModel)
      //console.log("myCar")

      console.log(myCar);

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
        interior_day: interior_day,
        parking_number: parking_number,
        interior_slot: interior_slot,
        exterior_slot: exterior_slot,
        tire_rotation_due_kms: null,
        image_path: "",
        status: "active",
        object_id: "jkdcsd",
        created_by: customerId._id,
      };
      // console.log("userCar");

      // console.log(userCar);

      //console.log(carModel)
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
          interior_day: myCar.interior_day,
          interior_slot: myCar.interior_slot,
          exterior_slot: myCar.exterior_slot,
          parking_number: myCar.parking_number,
          km_driven: myCar.km_driven,
          tire_rotation_due_kms: myCar.tire_rotation_due_kms,
          image_path: "",
          status: "active",
          object_id: "jkdcsd",
          created_by: customerId._id,
        };
        //console.log(userCar)
      } else {
        //console.log(" Found")
        //userCar="";
        //userCar={};
        //userCar=myCar;
        //console.log(userCar)

        const customer_cars = new CustomerCars(userCar);

        const customer_car = customer_cars.save();
        //userCar={};
        Object.assign(userCar, customer_car);
      }

      const customerAddress = await CustomerAddress.findOne({
        customer_id: customerId._id,
        locality_id: locality_id,
      });
      //console.log(customerAddress)
      var userAdd = {
        customer_id: customerId._id,
        address: address,
        address_name: address_name,
        locality_id: locality_id,
        locality_name: locality_name,
        tower: tower,
        status: "active",
        object_id: "jhhgjadgg",
        created_by: customerId._id,
        other_locality: other_locality,
      };
      if (customerAddress) {
        // console.log("Not found")
        //return next(CustomErrorHandler.notFound());
        Object.assign(userAdd, customerAddress);
      } else {
        //userAdd={};
        //console.log(customerAddress)
        const customer_address = new CustomerAddress(userAdd);
        const user_address = await customer_address.save();

        //userAdd={};
        //console.log(customer_address)
        Object.assign(userAdd, user_address);
      }

      if (userCar && userAdd) {
        const order = new Orders({
          object_id: "jdchhk",
          customer_id: customerId,
          order_id: 'ORDER_' + new Date().getTime(),
          customer_car_id: userCar,
          customer_car_no,
          user_id: null,
          order_type: "product: 1, service: 0, package: 0, subscription: 0",
          order_type_json: { "product": 1 },
          order_amount: order_amount,
          coupon_code: 0,
          total_discount: 0,
          tax_amount: 0,
          wallet_amount: 0,
          unit_price: unit_price,
          gst_value: gst_value,
          payable_amount: payable_amount,
          payment_mode: payment_mode,
          order_status: "Pending",
          payment_status: payment_status,
          customer_address: userAdd,
          customer_locality_id: locality_id,
          razorpay_txn_id: razorpay_txn_id,
          gst_percentage: gst_percentage
          // customer_name,
          // customer_contact,
          // created_by: customerId,
        });
        order_details = await order.save();
        orderId = order_details._id;
        newOrderId = order_details.order_id;

        if (order_details) {
          //     let order_item = new OrderItems({
          //         order_id: order_details._id,
          //         item_type: 'subscription',
          //         item_id:"",
          //         item_name:items_name,
          //         quantity:1,
          //         unit_price:"250", //car type and selected car modal package--->prices
          //         discount_per:"",
          //         start_date: "",
          //         tax_id:"",
          //         tax_percent:"",
          //         total_amount:"100",
          //     });
          //     const all_items=await order_item.save()

          // }
          if (items_name && items_name.length > 0) {
            for (let i = 0; i < items_name.length; i++) {
              // console.log(i)

              // console.log(items_name[i].productId.unit_price)
              // console.log("**************", items_name[i].productId.type);

              // let unit_price = items_name[i].productId.unit_price;
              // let total_amount=unit_price*quantity;
              // console.log("order type : ", items_name[i].productId.package_type);
              let item_type = items_name[i].productId.type;
              let start_date = service_date;
              // var order_subscription_id;
              //console.log(start_date);
              // start_date = moment(start_date, "DD-MM-YYYY");
              //console.log("start_date");
              //console.log(start_date);
              // start_date = moment(start_date, "DD-MM-YYYY");
              // start_date = new Date(start_date);
              // const currentDate = new Date();
              start_date = moment(start_date, "DD-MM-YYYY").toISOString();
              // expiryDate = moment(expiryDate, "DD-MM-YYYY").toISOString();
              // if(item_type=="subscription"){
              //     let quantity=1;
              //   let package_id= items_name._id;

              // const subscription = await Subscription.findOne({user_id: customerId._id,user_car_id :userCar._id,"item_name._id":package_id});

              // if(subscription){
              //     order_subscription_id=subscription._id;
              //     let updateSubscription = await Subscription.findOneAndUpdate({ _id:subscription._id},
              //         {
              //             $inc:{'renewal_count':1},
              //             $push: {
              //                 date: {
              //                     quantity,
              //                     unit_price,
              //                     discount_per:0,
              //                     tax_id:null,
              //                     tax_percent:0,
              //                     total_amount,
              //                     start_date: start_date,
              //                     end_date: expiryDate,
              //                     payment_date: currentDate,
              //                     order_id: order_details._id,
              //                 }
              //             }
              //         })

              // }
              // else{
              //     let itemSubscription = new Subscription({
              //         object_id: "subscriptionObjId",
              //         user_id: customerId._id,
              //         user_car_id: userCar._id,
              //         subscription_type: item_type,
              //         item_id:null,
              //         item_name:items_name,
              //         date: [
              //             {
              //                 quantity,
              //                 unit_price,
              //                 discount_per:0,
              //                 tax_id:null,
              //                 tax_percent:0,
              //                 total_amount,
              //                 start_date: start_date,
              //                 end_date: expiryDate,
              //                 payment_date: currentDate,
              //                 order_id: order_details._id,
              //             },
              //         ],
              //         created_by: customerId._id,
              //     });
              //    let save_subscriptions=await itemSubscription.save();
              //order_subscription_id = itemSubscription._id;

              //}
              let order_item = new OrderItems({
                order_id: order_details._id,
                object_id: "orderItemObjId",
                //subscription_id:order_subscription_id,
                item_type,
                item_id: null,
                item_name: items_name[i].productId,
                quantity: items_name[i].quantity,
                unit_price: payable_amount,
                discount_per: 0,
                start_date: start_date,
                tax_id: null,
                tax_percent: 0,
                total_amount,
                selected_variant: items_name[i].selected_variant ? items_name[i].selected_variant : []
              });
              const orderItems = await order_item.save();
            }
          }
        }
      }
      //console.log(customerId._id)


      if (payment_status == "Done") {
        const data = [];
        data["userId"] = userId;
        data["type"] = config.CREATE_ORDER;
        data["title"] = "WELCOME ON BOARD";
        data["payment_status"] = payment_status;
        data["usermail"] = customerId.email;
        data["message"] = "For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        data["order_id"] = orderId;
        NotificationController.sendNotification(data);

        const web = [];
        web["title"] = "NEW ORDER";
        web["body"] = "For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        NotificationController.sendWebPushNotification(web);

        const emailData = [];
        emailData['userEmail'] = userId.email;
        emailData['order_id'] = orderId;
        emailData['type'] = config.CREATE_ORDER;
        emailData['title'] = "WELCOME ON BOARD";
        emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
        emailData['order_amount'] = order_amount;
        emailData['order_type'] = 'product';
        emailData['payment_status'] = payment_status;
        emailData['customerName'] = customerId.name;
        emailData['customerContact'] = customerId.contact;
        emailData['customerEmail'] = customerId.email;
        emailData['gst_percentage'] = gst_percentage;
        emailData['gst_value'] = gst_value;
        NotificationController.sendMail(emailData);

        let name;
        name = "order"
        socketService.newOrderDetails(name);

        name = "subscription";
        socketService.newSubscriptionDetails(name);
        res.json({
          status: true,
          message: "Order created successfully",
          data: order_details,
          // response:  JSON.parse(response)
        });
      }
      else {
        const data = [];
        data["userId"] = userId;
        data["type"] = config.ORDER_RECEIVED;
        data["title"] = "ORDER RECEIVED";
        data['payment_status'] = payment_status;
        data["message"] = "For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂";
        data["order_id"] = orderId;
        NotificationController.sendNotification(data);

        const web = [];
        web["title"] = "NEW ORDER";
        web["body"] = "For product --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        NotificationController.sendWebPushNotification(web);

        const emailData = [];
        emailData['usermail'] = userId.email;
        emailData['order_id'] = orderId;
        emailData['type'] = config.CREATE_ORDER;
        emailData['title'] = "ORDER RECEIVED";
        emailData['message'] = 'Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂';
        emailData['order_amount'] = order_amount;
        emailData['order_type'] = 'product';
        emailData['payment_status'] = payment_status;
        emailData['customerName'] = customerId.name;
        emailData['customerContact'] = customerId.contact;
        emailData['customerEmail'] = customerId.email;
        emailData['gst_percentage'] = gst_percentage;
        emailData['gst_value'] = gst_value;
        NotificationController.sendMail(emailData);

        let name = "order"
        socketService.newOrderDetails(name);

        return res.json({
          status: true,
          message: "Order created successfully",
          data: order_details
        });
      }

    } catch (err) {
      return next(err);
    }
  },
  //  order adhoc api from mobile
  async reqOrderAdhoc(req, res, next) {
    const { addon_name, service_number, addon_type, description, category, company, dynamic_values, gst_value } = req.body;
    const customerId = req.body.customer_id;
    const registration_number = req.body.car_reg_no;
    const car_model = req.body.car_model;
    const locality_id = req.body.locality_id;
    const address = req.body.address;
    const address_name = req.body.address_name;
    const locality_name = req.body.locality_name;
    const tower = req.body.tower;
    const order_amount = req.body.order_amount;
    const color = req.body.color;
    const payment_mode = req.body.payment_mode;
    const payment_status = req.body.payment_status;
    // const coupon_code = req.body.coupon_code;
    // const total_discount = req.body.total_discount;
    // const total_amount = req.body.total_amount;

    // const tax_amount = req.body.tax_amount;
    // const wallet_amount = req.body.wallet_amount;
    const payable_amount = req.body.payable_amount;
    const unit_price = req.body.unit_price;
    const service_date = req.body.service_date;
    // const interior_start_time = req.body.interior_start_time;
    const userId = req.body.user_id;
    // const items_name = req.body.items_name;
    const customer_car_no = req.body.customer_car_no;
    const insurance_exp_date = req.body.insurance_exp_date;
    const pollution_exp_date = req.body.pollution_exp_date;
    const service_due_date = req.body.service_due_date;
    const other_locality = req.body.other_locality;
    const razorpay_txn_id = req.body.txnId;
    let orderId;
    let newOrderId = 'ORDER_' + new Date().getTime();
    let order_details;
    let addon_details;
    let categoryName = category.name;
    const quantity = req.body.quantity;
    try {
      const myCar = await CustomerCars.findOne({
        customer_id: customerId._id,
        registration_number: registration_number,
      });

      console.log("myCar", myCar._id);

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
      } else {
        const customer_cars = new CustomerCars(userCar);
        const customer_car = customer_cars.save();
        Object.assign(userCar, customer_car);
      }

      const customerAddress = await CustomerAddress.findOne({
        customer_id: customerId._id,
        locality_id: locality_id,
      });
      var userAdd = {
        customer_id: customerId._id,
        address: address,
        address_name: address_name,
        locality_id: locality_id,
        locality_name: locality_name,
        tower: tower,
        status: "active",
        object_id: "jhhgjadgg",
        created_by: customerId._id,
        other_locality: other_locality,
      };
      if (customerAddress) {
        Object.assign(userAdd, customerAddress);
      } else {
        const customer_address = new CustomerAddress(userAdd);
        const user_address = await customer_address.save();
        Object.assign(userAdd, user_address);
      }

      if (userCar && userAdd) {
        const order = new Orders({
          object_id: "jdchhk",
          customer_id: customerId,
          order_id: newOrderId,
          customer_car_id: userCar,
          customer_car_no,
          user_id: null,
          order_type: "product: 0, service: 0, package: 0, subscription: 0, Adhoc: 1",
          order_type_json: { "adhoc": 1 },
          order_amount: order_amount,
          coupon_code: 0,
          total_discount: 0,
          tax_amount: 0,
          wallet_amount: 0,
          gst_value: gst_value,
          payable_amount: payable_amount,
          unit_price: unit_price,
          payment_mode: payment_mode,
          order_status: "Pending",
          payment_status: payment_status,
          customer_address: userAdd,
          customer_locality_id: locality_id,
          razorpay_txn_id: razorpay_txn_id,
          gst_percentage: gst_percentage
        });
        order_details = await order.save();
        orderId = order_details._id;

        let currentDate = new Date();
        let expiryDate;
        let duration;
        let adhoc_type = addon_type.trim();
        // console.log("addon duration: ", adhoc_type);
        if (adhoc_type === '1 Year') {
          console.log("addon duration: ", adhoc_type);
          duration = 1;
          expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "years");
        } else if (adhoc_type === '6 Month') {
          console.log("addon duration: ", adhoc_type);
          duration = 6;
          expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "months");
        } else if (adhoc_type === '1 Month') {
          console.log("addon duration: ", adhoc_type);
          duration = 30;
          expiryDate = moment(currentDate, "DD-MM-YYYY").add(duration, "days");
        } else {
          console.log("addon duration: ", adhoc_type);
          expiryDate = moment(currentDate, "DD-MM-YYYY").add("2", "days");
        }

        let dynamicValuesArray = [];
        if (dynamic_values) {
          console.log("dynamic: ", dynamic_values);
          dynamic_values.map((val) => {
            dynamicValuesArray.push(val);
          });
        }

        let termsAndConditionUrl = [];
        let policyUrl = company.terms_and_condition_url;
        if (policyUrl) {
          policyUrl.map((p) => {
            termsAndConditionUrl.push(p);
          });
        }

        const addon = new Addon({
          addon_name: addon_name,
          customer_id: customerId,
          customer_car_id: myCar._id,
          customer_locality_id: locality_id,
          registration_number: registration_number,
          service_number: service_number,
          addon_type: addon_type,
          description,
          status: "active",
          unit_price: unit_price,
          addon_id: newOrderId,
          payment_status: "Done",
          start_date: new Date(),
          end_date: expiryDate,
          gst_value: gst_value,
          txn_id: razorpay_txn_id,
          category: category,
          company: company,
          car_model: car_model,
          dynamic_values: dynamicValuesArray,
          gst_percentage: gst_percentage
        });
        addon_details = await addon.save();

        if (order_details) {
          let start_date = service_date;
          start_date = moment(start_date, "DD-MM-YYYY").toISOString();
          let order_item = new OrderItems({
            order_id: order_details._id,
            object_id: "orderItemObjId",
            item_type: "Adhoc",
            item_id: null,
            item_name: category,
            quantity: quantity,
            unit_price: payable_amount,
            discount_per: 0,
            start_date: start_date,
            tax_id: null,
            tax_percent: 0,
            total_amount: payable_amount,
            selected_variant: [],
            terms_and_condition_url: termsAndConditionUrl
          });
          const orderItems = await order_item.save();
        }
      }

      if (addon_details) {

        // sending mail to company
        const emailData = [];
        emailData['type'] = config.CREATE_ORDER;
        emailData['title'] = `New Booking - ${addon_name} - Gigie`;
        emailData['message'] = 'All details of the booking -';
        emailData['customerName'] = customerId.name;
        emailData['customerContact'] = customerId.contact;
        emailData['customerEmail'] = customerId.email;
        emailData['carModel'] = car_model.name;
        emailData['carRegNo'] = registration_number;
        emailData['customerAddress'] = locality_id.address;
        emailData['customerLocality'] = locality_id.name;
        emailData['companyEmail'] = company.email;
        NotificationController.sendMailToCompany(emailData);

        if (categoryName === 'Driver on Call' || categoryName.toLowerCase() === 'driver on call') {
          fetch(`https://www.tatd.in/api/api.php?partner_number=8884872728&customer_number=${customerId.contact}&customer_name=${customerId.name}`)
            .then(response => response.json())
            .then(data => console.log(data))
            .catch((err) => {
              const emailData = [];
              emailData['title'] = `New Booking - Gigie`;
              emailData['message'] = 'Failed to call api';
              // NotificationController.sendMailToCompany(emailData);
            })
        }
      }

      if (payment_status == "Done") {
        const data = [];
        data["userId"] = userId;
        data["type"] = config.CREATE_ORDER;
        data["title"] = "WELCOME ON BOARD";
        data["payment_status"] = payment_status;
        data["usermail"] = customerId.email;
        data["message"] = "For Adhoc --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
        data["order_id"] = orderId;
        NotificationController.sendNotification(data);

        return res.json({
          status: true,
          message: "Order created successfully",
          data: addon_details,
          order_id: order_details._id
        });
      }
      else {
        // console.log("else cod: ");
        const data = [];
        data["userId"] = userId;
        data["type"] = config.ORDER_RECEIVED;
        data["title"] = "ORDER RECEIVED";
        data['payment_status'] = payment_status;
        data["message"] = "For Adhoc --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. Your Order received successfully. HAPPY CLEANING🙂🙂";
        data["order_id"] = orderId;
        NotificationController.sendNotification(data);

        return res.json({
          status: true,
          message: "Order created successfully",
          data: addon_details,
          order_id: order_details._id
        });
      }

    } catch (err) {
      console.log(err);
      return res.json({
        status: false,
        message: "Order Failed",
        data: err,
      });
      // return next(err);
    }
  },

  async getAllSubscription(req, res, next) {
    try {
      let count = await Subscription.countDocuments();
      const sub = await Subscription.find().populate('user_id').populate('user_car_id').populate({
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
      }).sort('-createdAt');

      var workbook = new ExcelJS.Workbook();
      var worksheet = workbook.addWorksheet('My Sheet');
      worksheet.columns = [
        { header: 'Customer Name', key: 'customer_name', width: 32 },
        { header: 'Contact', key: 'contact', width: 32 },
        { header: 'Email', key: 'email', width: 32 },
        { header: 'Registration Number', key: 'car_no', width: 32 },
        { header: 'Car Brand', key: 'car_brand', width: 32 },
        { header: 'Car Model', key: 'car_model', width: 32 },
        { header: 'Renewal Count', key: 'renewal_count', width: 32 },
        { header: 'Package Name', key: 'package_name', width: 32 },
        { header: 'Total Amount', key: 'total_amount', width: 32 },
        { header: 'Expiry Date', key: 'expiry_date', width: 32 }
      ];

      for (var i = 0; i < sub.length; i++) {
        var subscriptionId = sub[i]._id;
        const lastElem = await Subscription.find({ '_id': subscriptionId }, { 'date': { $slice: ["$date", -1] }, },);
        if (sub[i].user_car_id.car_model != null && sub[i].user_id != null) {
          worksheet.addRow({ customer_name: sub[i].user_id.name, contact: sub[i].user_id.contact, email: sub[i].user_id.email, car_no: sub[i].user_car_id.registration_number, car_brand: sub[i].user_car_id.car_model.car_brand_id.name, car_model: sub[i].user_car_id.car_model.name, renewal_count: sub[i].renewal_count, package_name: sub[i].item_name.name, expiry_date: lastElem[0].date[0].end_date, total_amount: lastElem[0].date[0].total_amount }).alignment = { vertical: 'top', horizontal: 'left' };
        }
        else if (sub[i].user_car_id.car_model == null && sub[i].user_id != null) {
          worksheet.addRow({ customer_name: sub[i].user_id.name, contact: sub[i].user_id.contact, email: sub[i].user_id.email, car_no: sub[i].user_car_id.registration_number, car_brand: null, car_model: null, renewal_count: sub[i].renewal_count, package_name: sub[i].item_name.name, expiry_date: lastElem[0].date[0].end_date, total_amount: lastElem[0].date[0].total_amount }).alignment = { vertical: 'top', horizontal: 'left' };
        }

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

  // filter startDate and endDate in due Subscription
  async filterDateDueSubscription(req, res, next) {
    try {
      const query = {
        $and: [
          { $expr: { $eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"] } },
          { $expr: { $gte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(req.body.startDate).setHours(0, 0, 0))] } },
          { $expr: { $lte: [{ $arrayElemAt: ["$date.end_date", -1] }, new Date(new Date(req.body.endDate).setHours(23, 59, 59))] } },
          { "close_subscription": { $ne: "CLOSE" } },
        ]
      };
      const count = await Subscription.find(query).countDocuments();
      const subscription = await Subscription.find(query)
        .populate('user_id').populate('user_car_id').populate({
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
        }).sort('-createdAt');
      if (!subscription) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { count, subscription: subscription } });
    } catch (err) {
      return next(err);
    }
  },

  // api created by ravindhar
  async getAllDueSubscription(req, res, next) {
    // the upcoming subscription going to be expired in next five days and payment status is pending
    var upcomingDueDate = new Date(new Date().setDate(new Date().getDate() + 5));
    let expiryDate = new Date(new Date(upcomingDueDate).toISOString());
    console.log("expiryDate ", expiryDate)
    try {
      var limit = parseInt(req.query.limit);
      var pageNumber = parseInt(req.query.page);
      const skip = (pageNumber - 1) * limit;

      const query = {
        $and: [
          { $expr: { $eq: [{ $arrayElemAt: ["$date.payment_status", -1] }, "Pending"] } },
          { $expr: { $lte: [{ $arrayElemAt: ["$date.end_date", -1] }, expiryDate] } },
          { "close_subscription": { $ne: "CLOSE" } }
        ]
      };
      let count = await Subscription.find(query).countDocuments();
      const subscription = await Subscription.find(query)
        .populate('user_id').populate('user_car_id').populate({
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
        })
        .skip(skip).limit(limit).sort('-createdAt');
      if (!subscription) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: count, users: subscription } });
      // res.json(user);
    } catch (err) {
      return next(err);
    }
  },

  async updatePaymentStatus(req, res, next) {
    let { orderId, paymentStatus, txnId } = req.body;
    try {
      let filter = { order_id: orderId };
      let update = {
        payment_status: paymentStatus,
        razorpay_txn_id: txnId,
      };
      const orders = await Orders.findOneAndUpdate(filter, update);
      let ordersId = orders._id;
      const order_details = await Orders.findOne({ _id: ordersId });
      console.log("ordersId...", order_details._id);
      if (orders) {
        res.json({ status: true, message: "successfully updated" });
        let ordersUserId = await Orders.find({ _id: ordersId });
        console.log("userId: ", ordersUserId[0].customer_id.user_id);
        const data = [];
        data["userId"] = ordersUserId[0].customer_id.user_id;
        data["type"] = config.PAYMENT_SUCCESS;
        data["title"] = "PAYMENT SUCCESS";
        data["message"] = "Your transaction has been processed successfully";
        data["order_id"] = ordersId;
        NotificationController.sendNotification(data);

        const web = [];
        web["title"] = "PAYMENT SUCCESS";
        web["body"] = "Your transaction has been processed successfully";
        // NotificationController.sendWebPushNotification(web);

        const emailData = [];
        emailData['type'] = config.PAYMENT_SUCCESS;
        emailData['title'] = "PAYMENT SUCCESS";
        emailData['message'] = "Your transaction has been processed successfully";
        emailData['customerName'] = ordersUserId[0].customer_id.name;
        emailData['customerContact'] = ordersUserId[0].customer_id.contact;
        emailData['order_type'] = ordersUserId[0].order_type;
        emailData['order_amount'] = ordersUserId[0].order_amount;
        emailData['payment_status'] = ordersUserId[0].payment_status;
        NotificationController.sendMail(emailData);
      } else {
        res.json({ status: true, message: "Failed to update" });
        let ordersUserId = await Orders.find({ _id: ordersId });
        console.log("userId: ", ordersUserId[0].customer_id.user_id);
        const data = [];
        data["userId"] = ordersUserId[0].customer_id.user_id;
        data["type"] = config.PAYMENT_FAILED;
        data["title"] = "PAYMENT FAILED";
        data["message"] = "Your Transaction has been failed, Please try again";
        data["order_id"] = order_details._id;
        NotificationController.sendNotification(data);

        const web = [];
        web["title"] = "PAYMENT FAILED";
        web["body"] = "Your Transaction has been failed, Please try again";
        // NotificationController.sendWebPushNotification(web);

        const emailData = [];
        emailData['type'] = config.PAYMENT_FAILED;
        emailData['title'] = "PAYMENT FAILED";
        emailData['message'] = "Your Transaction has been failed, Please try again";
        emailData['customerName'] = ordersUserId[0].customer_id.name;
        emailData['customerContact'] = ordersUserId[0].customer_id.contact;
        NotificationController.sendMail(emailData);
      }
    } catch (err) {
      console.log(err);
      res.json({ status: true, message: "Failed to update" });
    }
  },
  async updatePaytmOrder(req, res, next) {

    let { ORDERID, TXNID, TXNDATE, RESPCODE, STATUS, CHECKSUMHASH } = req.body;
    let payment_status;
    try {
      if (RESPCODE === 01) {
        payment_status = "Done";
      }
      else {
        const data = [];
        data["userId"] = null;
        data["type"] = null;
        data["title"] = "Payment Status";
        data["message"] = "Your Transaction is failed, Please try again";
        data["order_id"] = ORDERID;
        NotificationController.sendNotification(data);
      }
      let filter = { _id: ORDERID };
      let update = {
        payment_status: payment_status,
        transaction_id: TXNID,
        paytm_token: CHECKSUMHASH,
        paytm_response_code: RESPCODE,
        paytm_status: STATUS
      };
      const orders = await Orders.findOneAndUpdate(filter, update);
      if (orders) {
        res.json({ status: true, message: "successfully updated" });
      } else {
        res.json({ status: true, message: "something else" });
      }

    } catch (err) {
      console.log(err);
    }
  },

  async getAllOrders(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;

    try {
      let count = await Orders.find({ is_deleted: { $ne: "YES" } }).countDocuments();
      const orders = await Orders.find({ is_deleted: { $ne: "YES" } })
        .skip(skip)
        .limit(limit)
        .sort("-createdAt");
      if (!orders) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { count, orders } });
    } catch (err) {
      return next(err);
    }
  },

  // test api not used 
  async getAllOrderItem(req, res, next) {

    try {
      let count = await OrderItems.countDocuments();

      // let deletedData = [];
      // deleteOrderItemId.map(async(d)=> {
      //   const orderItem = await OrderItems.find({order_id: d}).sort("-createdAt");
      //   console.log(orderItem);
      //   deletedData.push(orderItem);
      // })
      const orderItem = await OrderItems.find({}).sort("-createdAt");
      if (!orderItem) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { count, orderItem } });
    } catch (err) {
      return next(err);
    }
  },


  async searchOrdersByCustomer(req, res, next) {
    try {
      let val = req.params.name;
      if (isNaN(val)) {
        // console.log(" if :", val);
        let query = {
          $and: [
            { 'customer_id.name': { $regex: val } },
            { is_deleted: { $ne: "YES" } }
          ]
        }
        let customerOrderDetails = await Orders.find(query);
        if (customerOrderDetails) {
          res.json({
            status: true,
            message: "customer found",
            data: customerOrderDetails,
          });
        } else {
          res.json({
            status: true,
            message: "no customer found",
            data: customerOrderDetails,
          });
        }
      } else {
        // console.log("else: " ,val);
        let query = {
          $and: [
            { 'customer_id.contact': parseInt(val) },
            { is_deleted: { $ne: "YES" } }
          ]
        }
        let customerOrder = await Orders.find(query);
        //  console.log(customerOrder);
        if (customerOrder) {
          res.json({
            status: true,
            message: "customer found",
            data: customerOrder,
          });
        } else {
          res.json({
            status: true,
            message: "No customer found",
            data: customerOrder,
          });
        }
      }
    } catch (err) {
      console.log(err);
    }
  },
  // filter startDate and endDate in Order
  async filterDateOrder(req, res, next) {
    try {
      // let date = new Date(new Date(req.body.startDate).setHours(00, 00, 00));
      // console.log("date" +  date)
      const orders = await Orders.find({
        createdAt: {
          $gte: new Date(new Date(req.body.startDate).setHours(0, 0, 0)),
          $lt: new Date(new Date(req.body.endDate).setHours(23, 59, 59))
        },
        is_deleted: { $ne: "YES" }
      }).sort({ createdAt: 'desc' })
      if (!orders) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "found", data: { count: orders.length, orders: orders } });
    } catch (err) {
      return next(err);
    }
  },

  async getOrdersByUser(req, res, next) {
    const customerId = req.params.id;
    console.log(customerId);
    try {
      const myOrder = await Orders.find({
        "customer_id._id": customerId,
        is_deleted: { $ne: "YES" }
      }).sort("-createdAt");
      if (!myOrder) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { myOrder } });
    } catch (err) {
      return next(err);
    }
  },

  async getOneOrderDetails(req, res, next) {
    console.log('get order details');
    const orderId = req.params.id;
    try {
      const oneOrder = await Orders.findOne({ _id: orderId });
      const oneOrderItems = await OrderItems.find({ order_id: orderId });
      /*const carDetails = await CustomerCars.find({
        _id: oneOrder.customer_car_id,
      });
      let itemDetails = [];
      for (let i = 0; i < oneOrderItems.length; i++) {
        itemDetails.push(await Package.find({ _id: oneOrderItems[i].item_id }));
      }*/
      if (!oneOrder) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({
        status: true,
        message: "",
        data: {
          oneOrder: oneOrder,
          order_items: oneOrderItems,
          //carDetails: carDetails,
          //itemDetails: itemDetails,
        },
      });
    } catch (err) {
      return next(err);
    }
  },
  async getSubscriptions(req, res, next) {
    let { user_id, user_car_id } = req.query;
    try {
      const subscriptions = await Subscription.find({
        user_id,
        user_car_id,
      });
      //const oneOrderItems = await OrderItems.find({ order_id: orderId });
      if (!subscriptions) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({
        status: true,
        message: "",
        data: { subscriptions },
      });
    } catch (err) {
      return next(err);
    }
  },

  async updateSubscriptions(req, res, next) {
    const subscriptionId = req.body._id;
    let {
      order_id,
      object_id,
      user_id,
      user_car_id,
      subscription_type,
      date,
      renewal_count,
    } = req.body;

    let dates = [];
    for (let i = 0; i < date.length; i++) {
      dates.push(date[i]);
    }

    renewal_count = renewal_count + 1;
    let currentDate = new Date();
    let dateAfter = new Date();
    dateAfter.setDate(dateAfter.getDate() + 30);

    let renewed_date = {
      start_date: currentDate,
      end_date: dateAfter,
      payment_date: currentDate,
      order_id: order_details._id,
    };

    /*object_id: subscriptionObjId,
          user_id: customerId,
          user_car_id: customer_car_id,
          subscription_type: item_type,
          date: [
            {
              start_date: currentDate,
              end_date: dateAfter,
              payment_date: currentDate,
              order_id: order_details._id,
            },
          ],
          created_by: customerId,*/
  },

  async old_updateOrder(req, res, next) {
    const orderId = req.params.id;
    let {
      customer_id,
      customer_car_id,
      customer_car_no,
      object_id,
      order_type,
      order_amount,
      coupon_code,
      total_discount,
      tax_amount,
      wallet_amount,
      payable_amount,
      payment_mode,
      order_status,
      payment_status,
      customer_address,
      customer_name,
      customer_contact,
    } = req.body;
    const updateOrder = Orders.findByIdAndUpdate(orderId, {
      customer_id,
      customer_car_id,
      customer_car_no,
      object_id: object_id,
      order_type,
      order_amount,
      coupon_code,
      total_discount,
      tax_amount,
      wallet_amount,
      payable_amount,
      payment_mode,
      order_status,
      payment_status,
      customer_address,
      customer_name,
      customer_contact,
      updated_by: customer_id,
    });
    const orderDetails = await updateOrder.exec();

    let orderItemsResult = [];
    let orderItems = req.body.itemList;

    if (orderItems && orderItems.length > 0) {
      for (let i = 0; i < orderItems.length; i++) {
        let {
          item_type,
          item_id,
          item_name,
          quantity,
          unit_price,
          discount_per,
          tax_id,
          tax_percent,
          total_amount,
          start_date,
        } = orderItems[i];
        let orderItem;
        if (!orderItems[i]._id) {
          orderItem = new OrderItems({
            order_id: orderId,
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            tax_id,
            tax_percent,
            total_amount,
            start_date,
          });
          orderItemsResult.push(await orderItem.save());
        } else {
          orderItem = OrderItems.findByIdAndUpdate(orderItems[i]._id, {
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            tax_id,
            tax_amount,
            total_amount,
            start_date,
          });
          orderItemsResult.push(await orderItem.exec());
        }
      }
    }
    await res.json({
      status: true,
      message: "data",
      data: {
        orderDetails: orderDetails,
        orderItems: orderItemsResult,
      },
    });
  },

  async updateOrder(req, res, next) {
    const orderId = req.params.id;
    const customerId = req.body.customer_id;
    let currentDate = new Date();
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
      object_id,

      // order_type,
    } = req.body;
    let orderItems = req.body.itemList;
    console.log("itemList");
    console.log(orderItems);
    let orderItemsTypeCount = [];
    orderItemsTypeCount[0] = 0;
    orderItemsTypeCount[1] = 0;
    orderItemsTypeCount[2] = 0;
    orderItemsTypeCount[3] = 0;
    orderItemsTypeCount[4] = 0;
    if (orderItems && orderItems.length > 0) {
      console.log("*** before for loop**");
      for (let i = 0; i < orderItems.length; i++) {
        if (orderItems[i].item_type == "Product") {
          orderItemsTypeCount[0]++;
        } else if (orderItems[i].item_type == "service") {
          orderItemsTypeCount[1]++;
        } else if (orderItems[i].item_type == "one_time") {
          orderItemsTypeCount[2]++;
        } else if (orderItems[i].item_type == "subscription") {
          orderItemsTypeCount[3]++;
        } else if (orderItems[i].item_type == "Adhoc") {
          orderItemsTypeCount[4]++;
        }
      }
      console.log("*** after for loop**");
    }
    let order_type =
      "product: " +
      orderItemsTypeCount[0] +
      ", service: " +
      orderItemsTypeCount[1] +
      ", package: " +
      orderItemsTypeCount[2] +
      ", subscription: " +
      orderItemsTypeCount[3] +
      ", Adhoc: " +
      orderItemsTypeCount[4];
    console.log('order_type', order_type);
    let order_type_json = {
      "product": orderItemsTypeCount[0],
      "service": orderItemsTypeCount[1],
      "package": orderItemsTypeCount[2],
      "subscription": orderItemsTypeCount[3],
      "adhoc": orderItemsTypeCount[4],
    }
    const updateOrder = Orders.findByIdAndUpdate(orderId, {
      customer_id,
      customer_car_id,
      customer_car_no,
      user_id,
      object_id: object_id,
      order_type,
      order_type_json,
      order_amount,
      coupon_code,
      total_discount,
      tax_amount,
      wallet_amount,
      payable_amount,
      payment_mode,
      order_status,
      payment_status,
      customer_address,
      gst_percentage: gst_percentage,
      gst_value: Math.round((payable_amount * 18) / 100),
      updated_by: customer_id,
      customer_locality_id: customer_address.locality_id,
    });

    // console.log("updateOrder : ", updateOrder);
    const orderDetails = await updateOrder.exec();

    let orderItemsResult = [];
    orderItems = req.body.itemList;

    if (orderItems && orderItems.length > 0) {
      for (let i = 0; i < orderItems.length; i++) {
        let {
          subscription_id,
          item_type,
          item_id,
          item_name,
          quantity,
          unit_price,
          discount_per,
          selected,
          tax_id,
          tax_percent,
          total_amount,
          start_date,
        } = orderItems[i];
        let orderItem;
        console.log(selected, "selected")
        let selected_vari = [];
        if (selected) {
          for (let i = 0; i < selected.length; i++) {
            selected_vari.push({ "name": selected[i] });
          }
        }
        console.log(selected_vari, "selected-veri");
        if (!orderItems[i]._id) {
          console.log("step1 :  ****** if orderitem not equal***");
          // For new order Item
          let orderItemObjId = "dghdggffhsdgj";
          let subscriptionObjId = "nggffcgcgng";
          console.log("******* outside if ", item_type);
          if (item_type == "subscription") {
            console.log("******* inside if ", item_type);
            console.log("nested if item_type == subscription");
            let subscriptionDuration =
              item_name && item_name.valid_for ? item_name.valid_for : 1;
            subscriptionDuration = subscriptionDuration * quantity;
            let expiryDate = moment(start_date, "DD-MM-YYYY").add(
              subscriptionDuration,
              "days"
            );

            // expiryDate = expiryDate.setDate(expiryDate.getDate() + subscriptionDuration);
            expiryDate = new Date(new Date(expiryDate).toISOString());
            start_new_date = new Date(new Date().toISOString());
            // expiryDate = moment(new Date(expiryDate)).toISOString();
            console.log("set expiryDate");
            console.log(expiryDate);
            if (subscription_id == null) {
              let itemSubscription = new Subscription({
                object_id: subscriptionObjId,
                user_id: customerId,
                user_car_id: customer_car_id._id,
                subscription_type: item_type,
                item_id,
                item_name,
                date: [
                  {
                    quantity,
                    unit_price,
                    discount_per,
                    tax_id,
                    tax_percent,
                    total_amount,
                    start_date: start_new_date,
                    end_date: expiryDate,
                    payment_date: currentDate,
                    order_id: orderId,
                    payment_status,

                  },
                ],
                created_by: customerId,
              });
              await itemSubscription.save();
              subscription_id = itemSubscription._id;
            } else {
              console.log("******* inside else ", item_type);
              // update subscription
              let updateSubscription = await Subscription.findOneAndUpdate(
                { _id: subscription_id },
                {
                  $inc: { renewal_count: 1 },
                  $push: {
                    date: {
                      quantity,
                      unit_price,
                      discount_per,
                      tax_id,
                      tax_percent,
                      total_amount,
                      start_date: start_new_date,
                      end_date: expiryDate,
                      payment_date: currentDate,
                      order_id: orderId,
                      payment_status,

                    },
                  },
                }
              );
            }
          }
          console.log("after nested if item_type != subscription");
          orderItem = new OrderItems({
            order_id: orderId,
            // object_id: orderItemObjId,
            subscription_id,
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            selected_variant: selected_vari,
            discount_per,
            start_date: start_date,
            tax_id,
            tax_percent,
            total_amount,
          });
          orderItemsResult.push(await orderItem.save());
        } else {
          console.log("step2: ******** else ************");
          let orderItemObjId = "dghdggffhsdgj";
          let subscriptionObjId = "nggffcgcgng";
          if (item_type == "subscription") {
            console.log("inside else ===> if item_type == subscription", item_type);
            let subscriptionDuration =
              item_name && item_name.valid_for ? item_name.valid_for : 1;
            subscriptionDuration = subscriptionDuration * quantity;
            let expiryDate = moment(start_date, "DD-MM-YYYY").add(
              subscriptionDuration,
              "days"
            );
            console.log("SSSSSS", expiryDate);
            expiryDate = new Date(new Date(expiryDate).toISOString());
            start_new_date = new Date(new Date().toISOString());
            // start_new_date = moment(start_date, "DD-MM-YYYY").format("YYYY-MM-DD");
            console.log("ssssss", start_new_date);
            // expiryDate = expiryDate.setDate(expiryDate.getDate() + subscriptionDuration);
            console.log("set expiryDate");
            console.log(expiryDate);
            if (subscription_id == null) {
              let itemSubscription = new Subscription({
                object_id: subscriptionObjId,
                user_id: customerId,
                user_car_id: customer_car_id._id,
                subscription_type: item_type,
                item_id,
                item_name,
                date: [
                  {
                    quantity,
                    unit_price,
                    discount_per,
                    tax_id,
                    tax_percent,
                    total_amount,
                    start_date: start_new_date,
                    end_date: expiryDate,
                    payment_date: currentDate,
                    // order_id: order_details._id,
                    order_id: orderId,
                    payment_status,

                  },
                ],
                created_by: customerId,
              });
              await itemSubscription.save();
              subscription_id = itemSubscription._id;
            } else {
              // update subscription
              let updateSubscription = await Subscription.findOneAndUpdate(
                { _id: subscription_id, "date.order_id": orderId },
                {
                  // $inc:{'renewal_count':1},
                  $set: {
                    "date.$.quantity": quantity,
                    "date.$.unit_price": unit_price,
                    "date.$.discount_per": discount_per,
                    "date.$.tax_id": discount_per,
                    "date.$.tax_percent": tax_percent,
                    "date.$.total_amount": total_amount,
                    "date.$.start_date": start_new_date,
                    "date.$.end_date": expiryDate,
                    "date.$.payment_date": currentDate,
                    "date.$.payment_status": payment_status,
                    // "date.$.order_id": orderId,
                  },
                }
              );
            }
          }
          console.log("inside else ===> after if item_type == subscription *****");
          if (payment_status == 'Done') {
            // invoiceController.invoiceGen(req, res, next, updateOrder._id); 
          }
          orderItem = OrderItems.findByIdAndUpdate(orderItems[i]._id, {
            // object_id: orderItemObjId,
            subscription_id,
            item_type,
            item_id,
            item_name,
            quantity,
            unit_price,
            discount_per,
            start_date: start_date,
            selected_variant: selected_vari,
            tax_id,
            tax_percent,
            total_amount,
          });
          orderItemsResult.push(await orderItem.exec());
        }
      }
    }
    let deletedItemList = req.body.deletedItemList;
    if (deletedItemList != undefined && deletedItemList.length > 0) {
      // Items to be deleted
      let countItems = deletedItemList.length;
      for (let i = 0; i < countItems; i++) {
        let item = deletedItemList[i];
        let itemId = item._id;
        let itemType = item.item_type;
        let subscription_id = item.subscription_id;
        let itemOrderId = item.order_id;
        if (itemType == "subscription") {
          // fetch subscription details by subscription id
          let subscriptionDetails = await Subscription.find({
            _id: subscription_id,
          });
          let dateArray = subscriptionDetails.date;
          let countDate =
            dateArray && dateArray.length > 0 ? dateArray.length : 0;

          let deleteSub;
          if (countDate > 0) {
            deleteSub = await Subscription.findOneAndUpdate(
              { _id: subscription_id },
              {
                $inc: { renewal_count: -1 },
                $pull: { date: { order_id: itemOrderId } },
              }
            );
          } else {
            deleteSub = await Subscription.deleteOne({ _id: subscription_id });
          }
          // either delete the subscription or remove and update the date array in json
        }
        // delete orderitem
        let deleteOrderItem = await OrderItems.deleteOne({ _id: item._id });
      }
    }
    await res.json({
      status: true,
      message: "data",
      data: {
        orderDetails: orderDetails,
        orderItems: orderItemsResult,
      },
    });
  },

  async getSubscriptionsByUser(req, res, next) {
    const customerId = req.params.id;
    try {
      const subscriptions = await Subscription.find({
        $and: [
          { user_id: customerId },
          { "close_subscription": { $ne: "CLOSE" } },
        ]
      })
        .populate("user_id")
        .populate({ path: "user_car_id", populate: [{ path: "car_model" }] })
        .sort("-createdAt");
      //const oneOrderItems = await OrderItems.find({ order_id: orderId });
      if (!subscriptions) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({
        status: true,
        message: "",
        data: { subscriptions },
      });
    } catch (err) {
      return next(err);
    }
  },

  async UploadScreenshot(req, res) {
    try {
      const url = "resources/screenshot/";
      var ts = Math.round(new Date().getTime() / 1000);
      await uploadscreenshot(req, res);
      console.log(req.body);
      let { customer_id, order_id } = req.body;

      if (req.file == undefined) {
        let screenshot = new Screenhot({
          customer_id,
          order_id,
          payment_img: "NaN",
        });
        let result = await screenshot.save();
        return res.json({
          status: true,
          message: "Successfully Uploaded Screenshot",
          data: result,
        });
      } else {
        const fileName = req.file.originalname;
        let screenshot = new Screenhot({
          customer_id,
          order_id,
          payment_img: url + fileName,
        });
        let result = await screenshot.save();
        return res.json({
          status: true,
          message: "Successfully Uploaded Screenshot",
          data: result,
        });
      }
    } catch (err) {
      console.log(err);
    }
  },

  async deleteOrder(req, res) {
    var orderid = req.params.id;

    let deletedOrder = await Orders.findOneAndUpdate({ _id: orderid }, { $set: { "is_deleted": "YES" } });
    let subscriptionDetails = await Subscription.findOne({ "date.order_id": orderid });

    if (subscriptionDetails) {
      // console.log("id "+subscriptionDetails._id)
      let subscriptionId = subscriptionDetails._id;
      let subArrayDate = subscriptionDetails.date;
      // console.log("orderid "+ subArrayDate);
      if (subArrayDate.length > 1) {
        // console.log("matched")
        subArrayDate.forEach(async function (day) {
          let matchOrderId = day.order_id;
          // console.log(matchOrderId);
          if (matchOrderId == orderid) {
            console.log("orderid " + matchOrderId);
            let updatesubscription = await Subscription.findOneAndUpdate({ "_id": subscriptionId }, { $pull: { "date": { "order_id": matchOrderId } } });
          }
        });

        console.log("length " + subArrayDate.length)
      } else if (subscriptionDetails.date.length == 1) {
        let deleteSubscription = await Subscription.findOneAndDelete({ "_id": subscriptionId });
      }

    }

    return res.json({
      status: true,
      message: "",
      data: subscriptionDetails,
    });

  },

  async allNewSubscription (req, res, next){
    try {
      const limit = parseInt(req.query.limit) || 10;
      const page = parseInt(req.query.page)  || 1;
      const skip = (page - 1) * limit;
      const count = await Subscription.countDocuments({renewal_count : 0});
      const result = await Subscription.find({renewal_count : 0, close_subscription : "OPEN"}).populate("user_id").populate("user_car_id").skip(skip).limit(limit).sort('-createdAt');
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({data : {count, result}});
    } catch (error) {
      consolr.log(error)
    }
  },
};

module.exports = orderController;

