const CustomErrorHandler = require("../services/CustomErrorHandler");
const Joi = require("joi");
const models = require("../models");
const subscription_plans = require("../models/subscription_plans");
const Package = models.Package;


const packageController = {
  async addPackage(req, res, next) {
    let name1 = req.body.name;
    console.log('add Package req.body');
    console.log(req.body);
    try {
      const exist = await Package.exists({ name: name1.trim() });
      if (exist) {
        return next(
          CustomErrorHandler.alreadyExist(
            "Packages already exist in db with this name."
          )
        );
      }
    } catch (err) {
      return next(err);
    }

    const { name, package_type, description, valid_for, status, isAppEnabled } = req.body;
    const object_id = "dhhfhgfjsdbjfk";
    let Items = [];
    for (let i = 0; i < req.body.items.length; i++) {
      let itemValue = req.body.items[i];
      let obj = { 'item_id': itemValue.item_id._id, 'item_name': itemValue.item_id.name, 'item_qty': itemValue.item_qty };
      Items.push(obj);
    }
    let Prices = [];
    for (let i = 0; i < req.body.prices.length; i++) {
      let data = req.body.prices[i];
      let obj = { 'car_type': data.car_type._id, 'price': data.price };
      Prices.push(obj);
    }
    console.log('Items');
    console.log(Items);
    const package = new Package({
      name,
      object_id,
      package_type,
      description,
      valid_for,
      status,
      isAppEnabled,
      items: Items,
      prices: Prices,
    });

    try {
      const result = await package.save();
      console.log(result);
      res.json({
        status: true,
        message: "Data saved successfully",
        data: result,
      });
    } catch (err) {
      res.json({
        status: true,
        message: err,
        data: [],
      });
      return next(err);
    }
  },



  async getAllPackages(req, res, next) {
    //console.log(parseInt(req.query.page));
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Package.countDocuments();
      const packages = await Package.find({}).skip(skip).limit(limit).populate({ path: 'items.item_id' }).populate({ path: 'prices.car_type' }).sort('-createdAt');
      if (!packages) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { packages, count } });
    } catch (err) {
      return next(err);
    }
  },
  async getAllActivePackages(req, res, next) {
    try {
      let count = await Package.find({ "isAppEnabled": "Yes", "status": "active" }).countDocuments();
      const packages = await Package.find({ "isAppEnabled": "Yes", "status": "active" }).populate({ path: 'items.item_id' }).populate({ path: 'prices.car_type' });
      if (!packages) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { packages, count } });
    } catch (err) {
      return next(err);
    }
  },

  async getOnePackage(req, res, next) {
    const packageId = req.params.id;
    try {
      const onePackage = await Package.findOne({ _id: packageId }).populate({ path: 'items.item_id' }).populate({ path: 'prices.car_type' });
      if (!onePackage) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { onePackage } });
    } catch (err) {
      return next(err);
    }
  },

  async updateOnePackage(req, res, next) {
    const updatePackageId = req.params.id;
    let { name, package_type, description, valid_for, status, isAppEnabled } = req.body;
    let name1 = req.body.name;
    name = name1.trim();
    let Items = [];
    for (let i = 0; i < req.body.items.length; i++) {
      let itemValue = req.body.items[i];
      let obj = { 'item_id': itemValue.item_id._id, 'item_name': itemValue.item_id.name, 'item_qty': itemValue.item_qty };
      Items.push(obj);
      // Items.push(req.body.items[i]);
    }
    let Prices = [];
    for (let i = 0; i < req.body.prices.length; i++) {
      let data = req.body.prices[i];
      let obj = { 'car_type': data.car_type._id, 'price': data.price };
      Prices.push(obj);
      // Prices.push(req.body.prices[i]);
    }
    try {
      let exist = await Package.findOne({ name: name });
      console.log(exist);
      if (exist != null) {
        if (exist._id != updatePackageId) {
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
    Package.findByIdAndUpdate(
      updatePackageId,
      {
        name,
        package_type,
        description,
        valid_for,
        status,
        isAppEnabled,
        items: Items,
        prices: Prices,
      }, { new: true },
      function (err, data) {
        if (err) {
          throw err;
        }
        return res.json({
          status: true,
          message: "updated Item",
          data: data,
        });
      }
    );
  },

  async deleteOnePackage(req, res, next) {
    let deletePackageId = req.params.id;
    Package.findOneAndRemove({ _id: deletePackageId }, function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "Delete Package",
        data: data,
      });
    });
  },


  async addSubscrpitionPlan(req, res, next) {
    let annually = [];
    let package_id = req.body.package_id;
    for (let i = 0; i < req.body.annually_price.length; i++) {
      let data = req.body.annually_price[i];
      let obj = { 'car_type': data.car_type, 'price': data.price };
      annually.push(obj);
    }

    let monthly = [];
    for (let i = 0; i < req.body.monthly_price.length; i++) {
      let data = req.body.monthly_price[i];
      let obj = { 'car_type': data.car_type, 'price': data.price };
      monthly.push(obj);
    }

    let quarterly = [];
    for (let i = 0; i < req.body.quarterly_price.length; i++) {
      let data = req.body.quarterly_price[i];
      let obj = { 'car_type': data.car_type, 'price': data.price };
      quarterly.push(obj);
    }

    let half_yearly = [];
    for (let i = 0; i < req.body.half_yearly_price.length; i++) {
      let data = req.body.half_yearly_price[i];
      let obj = { 'car_type': data.car_type, 'price': data.price };
      half_yearly.push(obj);
    }

    const subscription = new subscription_plans({
      package_id: package_id,
      annually: annually,
      monthly: monthly,
      quarterly: quarterly,
      half_yearly: half_yearly,
    });
    const result = await subscription.save();
    res.json({ status: true, data: {result} });

  },

  async getdailyCarClean (req, res, next){
    let package_name = req.body.package_name;

    let result = await Package.aggregate([
      {
        $match: {
          $and: [
            {
              name : package_name
            }
          ]
        }
      },
      {
        $lookup: {
          from: "subscriptionPlans",
          localField: "_id",
          foreignField: "package_id",
          as: "plans",
        }
      },
    ]);

    res.json({data : {result}});

  },


};

module.exports = packageController;
