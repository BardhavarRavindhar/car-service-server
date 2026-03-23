const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");
const mongoose = require("mongoose");
const moment = require('moment');
const config = require("../config");
const User = models.User;
const CustomerCars = models.CustomerCars;
const CustomerAddress = models.CustomerAddress;
const Package = models.Package;
const Customer = models.Customer;
const Subscription = models.Subscription;
const OrderItems = models.OrderItems;
const CarBrand = require("../models/car_brands");
const CarModel = require("../models/car_model");
const Localities = models.Localities;

const SECRET_TOKEN_CLIENT = config.SECRET_TOKEN_CLIENT;

const bcrypt = require("bcrypt");
const B2C_Client = require("../models/b2c_client");
const SecretToken = require("../models/secretToken");
const Orders = require("../models/orders");
const secretToken = require("../models/secretToken");



const otherCustomerController = {




    async tokengenerateClientCreate(req, res, next) {
        let { email, name, contact, locality } = req.body;
        let message = '';

        let cleanedNumber = contact.replace(/[^\d]/g, '');
        if (cleanedNumber.length > 10) {
            cleanedNumber = cleanedNumber.substr(Math.max(0, cleanedNumber.length - 10));
        } else if (cleanedNumber.length < 10) {
            message = 'Invalid Number';
            res.status(400).send({ message: message })
        }
        if ((await B2C_Client.exists({ contact: cleanedNumber }))) {
            message = 'Client already exists';
            res.status(400).send({ message: message })
        } else if ((await B2C_Client.exists({ email: email }))) {
            message = 'Client already exists';
            res.status(400).send({ message: message })
        } else {
            const b2c_client = new B2C_Client({
                name,
                email,
                contact: cleanedNumber,
                status: "Active",
                locality,
            });
            const client = await b2c_client.save();
            const currentTime = new Date();
            let key = SECRET_TOKEN_CLIENT + currentTime;
            if (!client) {
                return next(CustomErrorHandler.notFound());
            }
            const secret = new SecretToken({
                secret_token: await bcrypt.hash(key, 10),
                b2c_client_id: client._id,

            });
            const token = await secret.save();
            res.json({ status: true, data: { token, client } });
        }



    },

    async thirdPartyApi(req, res, next) {


        let {
            email,
            name,
            contact,
            address,
            locality_id,
            locality_name,
            tower,
            flat,
            other_locality,
            car_model,
            color,
            registration_number,
            insurance_exp_date,
            pollution_exp_date,
            service_due_date,
            tire_rotation_due_kms,
            service_due_km,
            km_driven,
            interior_day,
            exterior_slot,
            interior_slot,
            parking_number,
            gst_percentage,
            payable_amount,
            gst_value,
            unit_price,
            razorpay_txn_id,
            order_amount,



        } = req.body;
        let role = "customer";

        let orderId;
        let newOrderId;
        let customer_car_no = registration_number;

        const token = req.headers.authorization;

        const secretClient = await SecretToken.findOne({ secret_token: token });

        console.log("before if strtaed", secretClient.b2c_client_id);

        let cleanedNumber = contact.replace(/[^\d]/g, '');
        if (cleanedNumber.length > 10) {
            cleanedNumber = cleanedNumber.substr(Math.max(0, cleanedNumber.length - 10));
        } else if (cleanedNumber.length < 10) {
            message = 'Invalid Number';
            res.status(400).send({ message: message })
        }

        if ((await User.exists({ contact: cleanedNumber }))) {
            console.log(" if strtaed")
            message = 'User already exists';
            res.status(400).send({ message: message });
        } else if ((await User.exists({ email: email }))) {
            console.log("else if strtaed")
            message = 'User already exists';
            res.status(400).send({ message: message });
        } else {
            console.log("else strtaed")
            const user = new User({
                name,
                email,
                contact:cleanedNumber,
                role,
                password: await bcrypt.hash("12345678", 10),
            });
            const user_details = await user.save();

            const customer = new Customer({
                user_id: user_details._id,
                name: name,
                email: email,
                contact: cleanedNumber,
                role: role,
                b2c_clientId: secretClient.b2c_client_id,
            });
            const customer_details = await customer.save();

            if (user_details && customer_details) {
                let customer_address = new CustomerAddress({
                    customer_id: customer_details._id,
                    address: address,
                    address_name: address,
                    locality_id: locality_id,
                    locality_name: locality_name,
                    tower: tower,
                    flat: flat,
                    other_locality: other_locality,
                    created_by: customer_details._id,
                });
                let address_details = await customer_address.save();

                const customer_cars = new CustomerCars({
                    customer_id: customer_details._id,
                    car_model: car_model,
                    color: color,
                    registration_number: registration_number,
                    insurance_exp_date: insurance_exp_date,
                    pollution_exp_date: pollution_exp_date,
                    service_due_date: service_due_date,
                    service_due_km: service_due_km,
                    km_driven: km_driven,
                    tire_rotation_due_kms: tire_rotation_due_kms,
                    interior_day: interior_day,
                    exterior_slot: exterior_slot,
                    interior_slot: interior_slot,
                    parking_number: parking_number,
                    status: "active",
                    object_id: "jkdcsd",
                    created_by: customer_details._id,
                });
                let car_details = await customer_cars.save();
                let userCarId = car_details._id;

                if (address_details && car_details) {
                    const order = new Orders({
                        object_id: "jdchhk",
                        order_id: 'ORDER_' + new Date().getTime(),
                        customer_id: customer_details,
                        customer_car_id: car_details,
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
                        payment_mode: 'Third-Party',
                        order_status: "Pending",
                        payment_status: "Done",
                        customer_address: address_details,
                        customer_locality_id: locality_id,
                        razorpay_txn_id: razorpay_txn_id
                    });
                    let order_details = await order.save();
                    orderId = order_details._id;
                    newOrderId = order_details.order_id;


                    if (order_details) {

                        let items_name = await Package.findOne({ name: "Daily Car Cleaning" })


                        let unit_price = payable_amount;
                        let total_amount = unit_price * 1;
                        let item_type = "subscription";
                        let start_date = new Date();
                        let order_subscription_id;
                        let subscriptionDuration = 30;

                        let expiryDate = moment(start_date, "DD-MM-YYYY").add(
                            subscriptionDuration,
                            "days"
                        );
                        const currentDate = new Date();
                        if (item_type == "subscription") {

                            let quantity = 1;
                            let package_id = items_name._id;

                            const subscription = await Subscription.findOne({
                                user_id: customer_details._id,
                                user_car_id: car_details._id,
                                "item_name._id": package_id,
                            });

                            if (subscription) {
                                order_subscription_id = subscription._id;
                                let updateSubscription = await Subscription.findOneAndUpdate(
                                    { _id: subscription._id },
                                    {
                                        $inc: { renewal_count: 1 },
                                        $push: {
                                            date: {
                                                quantity,
                                                unit_price,
                                                user_car_id: car_details._id,
                                                discount_per: 0,
                                                tax_id: null,
                                                tax_percent: 0,
                                                total_amount,
                                                start_date: new Date(start_date),
                                                end_date: new Date(expiryDate),
                                                payment_date: currentDate,
                                                order_id: order_details._id,
                                                payment_status,

                                            },
                                        },
                                    }
                                );
                            } else {
                                console.log("else");
                                console.log(userCarId);

                                let itemSubscription = new Subscription({
                                    object_id: "subscriptionObjId",
                                    user_id: customer_details._id,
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
                                            payment_status: "Done",
                                        },
                                    ],
                                    created_by: customer_details._id,
                                });
                                let save_subscriptions = await itemSubscription.save();

                                order_subscription_id = save_subscriptions._id;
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

                            res.json({ status: true, data: { order_details } })
                        }


                    }




                }

            } else {
                return next(CustomErrorHandler.notFound());
            }
        }

    },

    async allCarBrands(req, res) {
        try {
            const carbrand = await CarBrand.find();
            if (!carbrand) {
                console.log("Car Type not found 404");
            }
            res.json({ status: true, data: { carbrand } });
        } catch (err) {
            console.log(err)
            return next(err);
        }
    },

    async getAllModelByBrand(req, res, next) {
        try {
            const id = req.body.id;
            const AllModel = await CarModel.find({ car_brand_id: id, status: "active" }).populate('car_category').populate('car_brand_id').sort('-createdAt');
            if (AllModel.length > 0) {
                return res.json({ status: true, message: "Found", data: AllModel });
            } else {

                return res.json({ status: false, message: "Data not found.." });
            }
        } catch (err) {
            return next(err);
        }
    },

    async allLocalities(req, res, next) {
        try {
            const localities = await Localities.find();
            if (!localities) {
                return next(CustomErrorHandler.notFound());
            }
            res.json({ status: true, data: { localities } });
        } catch (err) {
            return next(err);
        }
    },

    async getClientLocality(req, res) {
        try {
            const token = req.headers.authorization;
            const secretClient = await SecretToken.findOne({ secret_token: token }).populate("b2c_client_id");
            if(secretClient){
                let locality = secretClient.b2c_client_id.locality;
                let result = await Localities.find({name : {$in : locality}})
                res.json({status: true , data : { result}})
            }
        } catch (error) {
            console.log(error);
        }
    },

};


module.exports = otherCustomerController;