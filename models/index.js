const User = require("./user");
const RefreshToken = require("./refreshToken");
const Package = require("./packages");
const Addon = require("./req_add_on");
const Category = require("./category");
const Company = require("./company");
const ServiceItem = require("./service_item");
const Car = require("./car");
const Localities = require("./localities");
const CustomerAddress = require("./customer_address");
const CustomerCars = require("./customer_cars");
const Customer = require("./customer");
const Orders = require("./orders");
const OrderItems = require("./order_items");
const Subscription = require("./subscriptions");
const Support = require("./support");
const Otp = require("./otp");
const Notification = require("./notification");
const Carts = require("./carts");
const Feedback = require("./feedback");
const Screenshot=require("./screenshot");
const AppVersion=require("./appVersion");
const Client = require("./client");
const HubDetail = require("./hub_details");
const TodayCleaner = require("./todayCleaner");
const OpsAppVersion = require("./ops_app_version");



// export { default as User } from "./user";
// export { default as RefreshToken } from "./refreshToken";
// export { default as ServiceItem } from "./service_item";
// export { default as Package } from "./packages";
module.exports = {
  User,
  RefreshToken,
  ServiceItem,
  Package,
  Addon,
  Car,
  Localities,
  CustomerAddress,
  CustomerCars,
  Customer,
  OrderItems,
  Orders,
  Subscription,
  Support,
  Otp,
  Notification,
  Carts,
  Feedback,
  Screenshot,
  AppVersion,
  Category,
  Company,
  Client,
  HubDetail,
  TodayCleaner,
  OpsAppVersion
};
