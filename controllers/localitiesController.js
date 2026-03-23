const CustomErrorHandler = require("../services/CustomErrorHandler");
const Joi = require("joi");
const models = require("../models");
const User = models.User;
const Localities = models.Localities;

const localitiesController = {
  async addLocality(req, res, next) {
    let name1 = req.body.name;
    try {
      const exist = await Localities.exists({ name: name1.trim() });
      if (exist) {
        return next(
          CustomErrorHandler.alreadyExist(
            "Locality already exist in db with this name."
          )
        );
      }
    } catch (err) {
      return next(err);
    }
    const {
      name,
      address,
      status,
      locality_type,
      lat_long,
      state,
      pincode,
      city,
      total_no_of_parkings,
    } = req.body;
    const object_id = "hgjgdjgsjdfd";
    let Parkings = [];
    for (let i = 0; i < req.body.parkings.length; i++) {
      Parkings.push(req.body.parkings[i]);
    }
    const localities = new Localities({
      name,
      address,
      status,
      locality_type,
      lat_long,
      state,
      pincode,
      city,
      object_id,
      total_no_of_parkings,
      parkings: Parkings,
    });
    try {
      const result = await localities.save();
      console.log(result);
      return res.json({
        status: true,
        message: "Data saved successfully",
        data: result,
      });
    } catch (err) {
      return res.json({
        status: false,
        message: "error",
        data: [],
      });
    }
  },

  async getAllLocalities(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let count = await Localities.countDocuments();
      const localities = await Localities.find({}).skip(skip).limit(limit).sort('-createdAt');
      if (!localities) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { localities, count } });
    } catch (err) {
      return next(err);
    }
  },

  async getOneLocality(req, res, next) {
    const localityId = req.params.id;
    try {
      const oneLocality = await Localities.findOne({ _id: localityId });
      if (!oneLocality) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { oneLocality } });
    } catch (err) {
      return next(err);
    }
  },

  async updateOneLocality(req, res, next) {
    console.log('update locality');
    console.log(req.params);
    console.log(req.body);
    let updateLocalityId = req.params.id;
    console.log('updateLocalityId:'+updateLocalityId);
    let {
      name,
      address,
      status,
      locality_type,
      lat_long,
      state,
      pincode,
      city,
      total_no_of_parkings,
    } = req.body;
    let name1 = req.body.name;
    name = name1.trim();
    let Parkings = [];
    for (let i = 0; i < req.body.parkings.length; i++) {
      Parkings.push(req.body.parkings[i]);
    }
    try {
      let exist = await Localities.findOne({ name: name });
      if (exist && exist._id != updateLocalityId) {
        return next(
          CustomErrorHandler.alreadyExist(
            "This Locality with this name already exist"
          )
        );
      }
    } catch (err) {
      return next(err);
    }
    Localities.findByIdAndUpdate(
      updateLocalityId,
      {
        name,
        address,
        status,
        locality_type,
        lat_long,
        state,
        pincode,
        city,
        total_no_of_parkings,
        parkings: Parkings,
      },
      function (err, data) {
        if (err) {
          throw err;
        }
        return res.json({
          status: true,
          message: "updated Locality",
          data: data,
        });
      }
    );
  },

  async deleteLocality(req, res, next) {
    let deleteLocalityId = req.params.id;
    Localities.findOneAndRemove(
      { _id: deleteLocalityId },
      function (err, data) {
        if (err) throw err;
        return res.json({
          status: true,
          message: "Deleted Locality",
          data: data,
        });
      }
    );
  },
  async searchLocality(req, res, next) {
    let val= req.query.name;
    Localities.find({"name":{'$regex': new RegExp(val, "i")},"status":"active"}).exec((err,locality) =>{
    //Customer.find({$where: 'this.contact.toString().match(new RegExp(val, "i"))'}, function(err,customer) {
      if (err){
        res.json({
          status: true,
          message: "Invalid data",
          data: [],
        });
      }else{
          if (locality.length>0){
          res.json({
            status: true,
            message: "locality found",
            data: locality,
          });
        }else{
          Localities.aggregate([
            {$addFields: {number: {$toString: '$name'}}},
            {$match: {number: new RegExp(val, "i")}}
            ],function(err,locality){
              if (err){
                res.json({
                  status: true,
                  message: err,
                  data: err,
                });
              
              }else{
                res.json({
                  status: true,
                  message: "locality found",
                  data: locality,
                });
              }
            });
        }
      }
  });
  },

  async searchLocalityHub(req, res, next) {
    let val= req.query.name;
    Localities.find({"name":{'$regex': new RegExp(val, "i")},"status":"active","locality_type":"hub" }).exec((err,locality) =>{
    //Customer.find({$where: 'this.contact.toString().match(new RegExp(val, "i"))'}, function(err,customer) {
      if (err){
        res.json({
          status: true,
          message: "Invalid data",
          data: [],
        });
      }else{
          if (locality.length>0){
          res.json({
            status: true,
            message: "locality found",
            data: locality,
          });
        }else{Localities.aggregate([
          {$addFields: {number: {$toString: '$name'}}},
          {$match: {number: new RegExp(val, "i")}}
          ],function(err,locality){
            if (err){
              res.json({
                status: true,
                message: err,
                data: err,
              });
            
            }else{
              res.json({
                status: true,
                message: "locality found",
                data: locality,
              });
            }
          });
        }
      }
  });
  },

  async getAllB2CLocalities(req, res, next) {
    const limit = parseInt(req.query.limit);
    const page = parseInt(req.query.page);
    const skip = (page - 1) * limit;
    try {
      let localities = [];
      let count = await Localities.countDocuments({locality_type: "society"});
      const result = await Localities.find({locality_type: "society"}).skip(skip).limit(limit);
      if (!result) {
        return next(CustomErrorHandler.notFound());
      }else{
        for( let i=0; i<result.length;i++){
          let local = result[i].name;
          let detail = result[i];
          let count = await User.countDocuments({ role: { $eq: 'Cleaner' }, locality_name: {$in : local} });
          console.log(count);
          detail.set('totalCleaner', count, { strict: false });
          localities.push(detail);
        }
      }

      res.json({ status: true, message: "", data: { localities, count } });
    } catch (err) {
      return next(err);
    }
  },

};

module.exports = localitiesController;
