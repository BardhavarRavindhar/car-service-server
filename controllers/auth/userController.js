const models = require("../../models");
const config = require("../../config");
var socketService = require('../../socket/sockets');
const User = models.User;
const Support = models.Support;
const bcrypt = require("bcrypt");
const CustomErrorHandler = require("../../services/CustomErrorHandler");
const mongoose = require("mongoose");
const NotificationController=require("../notificationController")
const CustomerAddress = require('../../models/customer_address');
const userController = {
  async addNewUser(req, res, next) {
    try{
      let { name, email, contact, role,password,address,status,locality_id,locality_name,operation_type } = req.body;
      if (await User.exists({ contact: contact }) && await User.exists({ email: email })) {
        return res.json({
          status: false, 
          message: "User exists with contact number and email",
          data: null,
        }); 
      }
      else if (await User.exists({ contact: contact })) {
        return res.json({
          status: false, 
          message: "User exists with contact number",
          data: null,
        });
      } 
      else if(await User.exists({ email: email })){
        return res.json({
          status: false,
          message: "User exists with email",
          data: null,
        });
      }else {
        const user = new User({
          name,
          email, 
          contact,
          role,
          password: await bcrypt.hash(password, 10),
          address,
          status,
          locality_id,
          locality_name,
          operation_type
        });
        user_details = await user.save();
        res.json({
          status: true,
          message: "User created successfully",
          data: { user_details},
        });
        
      }
    }catch(e){
      console.log(e);
    }
  },
  async updateUser(req,res,next) {
    let { name, email, contact, role, userId,password,address,status,locality_id,locality_name ,operation_type} = req.body;
    User.findOneAndUpdate({"_id":userId},{$set:{
      "name":name,
      "email":email,
      "role":role,
      "contact":contact,
      "password":await bcrypt.hash(password, 10),
      'address':address,
      'status':status,
      'locality_id':locality_id,
      'locality_name':locality_name,
      'operation_type':operation_type
    }},function(err,user){
        if (err){
            console.log(err);
            res.json({status: false, message: 'Failed to update user'});
        }else { 
            res.json({status: true, message: 'User updated'});
        }
    });
  },
  async getAllUsers(req, res, next) {
    // var limit = parseInt(req.query.limit);
    // var pageNumber = parseInt(req.query.page);
    // limit = limit == -1 ? 10000 :limit;
    // var resultsPerPage = limit >= 0 ? parseInt(limit): 10;
    try {
      let count = await User.countDocuments();
      User.find(
        // {$skip: resultsPerPage * pageNumber },
        // {$limit: resultsPerPage}
      ).populate('locality_id').exec((err,users)=>{
        if(err){
          console.log(err);
          res.json({ status: false, message: "error",data:err });
        }else{
          if (!users) {
                return next(CustomErrorHandler.notFound());
          } else {
                res.json({ status: true, message: "user found", data: {count,users }});
          }
        }
      });
    } catch (err) {
      return next(err);
    }
  },
  async me(req, res, next) {
    try {
      const user = await User.findOne({ _id: req.user._id }).select(
        "-password -updatedAt -__v"
      );
      if (!user) {
        return next(CustomErrorHandler.notFound());
      }
      res.json(user);
    } catch (err) {
      return next(err);
    }
  },
  async getUserByLocalityId(req,res,next){
    let {id} = req.query;
    console.log('user by localityId:',req);
    console.log('user by localityId:',req.query);
    let commonUser = await User.findOne({role:{$ne:'customer'},'contact':3344226666}).populate('locality_id');
    if(id == null || id == undefined || id == '') {
      console.log('Invalid Locality Id:',id);
      let users = [];
      users.push(commonUser);
      res.json({ status: false, message: "error",data:{users}});
    } else {
      try {
        console.log(commonUser);
        User.find({'locality_id':id,role:{$ne:'customer'}}    
        ).populate('locality_id').exec((err,users)=>{
          if(err){
            console.log(err);
            let users = [];
            users.push(commonUser);
            res.json({ status: false, message: "error",data:{users} });
          }else{
            if (!users) {
                  return next(CustomErrorHandler.notFound());
            } else {
                console.log(commonUser);
                  users.push(commonUser);
                  res.json({ status: true, message: "user found", data: {users}});
            }
          }
        });
      } catch (err) {
        return next(err);
      }
    }    
  },
  async addNewSupport(req, res, next) {
    let { customer_id, customer_car_id, user_id, problem,comment,status, contact, locality_id} = req.body; 
      const sup = new Support({
        customer_id, customer_car_id, user_id, problem,comment,status, contact, locality_id
      });
      let details = await sup.save();

      let user = await User.findOne({_id: user_id}).populate('locality_id'); 
      let localityName = user.locality_name;
      if(localityName == ""){
        let locality_add =  await CustomerAddress.findOne({customer_id:customer_id}).populate('locality_id');
        localityName = locality_add.locality_id.name;
      }
      const data=[]
      data['userId']=customer_id.user_id;
      data['type'] = config.CREATE_SUPPORT;
      data['title']='COMPLAINT'
      data['message']="Your concern is extremely important to us and will be resolved in next 24 hours.If the concern still remains unresolved,feel free to call us.";
      data['order_id']=null;
      NotificationController.sendNotification(data);
      
      
      const web = [];
      web["userId"] = customer_id.user_id;
      web["type"] = config.CREATE_SUPPORT;
      web["title"] = "NEW COMPLAINT";
      web["body"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
      web["order_id"] = null;
      NotificationController.sendWebPushNotification(web);
      

      const emailData=[];
      emailData['type'] =config.CREATE_SUPPORT;
      emailData['title']="COMPLAINT";
      emailData['message']='Your concern is extremely important to us and will be resolved in next 24 hours.If the concern still remains unresolved,feel free to call us.';
      emailData['customerName']=customer_id.name;
      emailData['customerContact']=customer_id.contact;
      emailData['customerEmail']=customer_id.email;
      emailData['complaintStatus']=status;
      emailData['complaintProblem']=problem;
      emailData['complaintComment']=comment;
      emailData['localityName']= localityName;

      NotificationController.sendMail(emailData);

      let name = "complaint";
      socketService.newComplaintDetails(name);
      
      return res.json({
        status: true,
        message: "Saved successfully",
        data: { details},
      });
  },
  async updateSupport(req,res,next) {
    let { supportId,customer_id, customer_car_id, user_id, problem,comment,status} = req.body;     
    Support.findOneAndUpdate({"_id":supportId},{$set:{
      "customer_id":customer_id,
      "customer_car_id":customer_car_id, 
      "user_id":user_id, 
      "problem":problem,
      "comment":comment,
      "status":status
    }},async function(err,data){
        if (err){
            console.log(err);
            res.json({status: false, message: 'Failed to update support'});
        }else { 
          console.log("status", status);
          if(status == "Resolved"){
            let user = await User.findOne({_id: user_id}).populate('locality_id'); 
            let localityName = user.locality_name;
            console.log(localityName);
            if(localityName == ""){
              let locality_add =  await CustomerAddress.findOne({customer_id:customer_id}).populate('locality_id');
              localityName = locality_add.locality_id.name;
            }
            console.log("resolved");
            const data=[]
            data['userId']=customer_id.user_id
            data['type'] = config.UPDATE_SUPPORT
            data['title']="COMPLAINT RESOLUTION";
            data['message']='Your concern has been resolved, complaint ticket has been closed on our end.'
            data['order_id']=null;
            NotificationController.sendNotification(data);

            const web = [];
            web["userId"] = customer_id.user_id;
            web["type"] = config.UPDATE_SUPPORT;
            web["title"] = "RESOLVED COMPLAINT";
            web["body"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
            web["order_id"] = null;
            NotificationController.sendWebPushNotification(web);
  
            const emailData=[];
            emailData['usermail']=customer_id.email;
            emailData['type'] =config.UPDATE_SUPPORT;
            emailData['title']="COMPLAINT RESOLUTION";
            emailData['message']='Your concern has been resolved, complaint ticket has been closed on our end.';
            emailData['customerName']=customer_id.name;
            emailData['customerContact']=customer_id.contact;
            emailData['customerEmail']=customer_id.email;
            emailData['complaintStatus']=status;
            emailData['complaintProblem']=problem;
            emailData['complaintComment']=comment;
            emailData['localityName']= localityName;
            NotificationController.sendMail(emailData);
          }else if(status=="InProgress"){
            console.log("InProgress");
            const data=[]
            data['userId']=customer_id.user_id
            data['type'] = config.UPDATE_SUPPORT
            data['title']="COMPLAINT INPROGRESS";
            data['message']="Your compliant is inprogress. It will be resolved in next 24 hours. If the concern still remains unresolved,feel free to call us.";
            data['order_id']=null;
            NotificationController.sendNotification(data);

            const web = [];
            web["userId"] = customer_id.user_id;
            web["type"] = config.UPDATE_SUPPORT;
            web["title"] = "COMPLAINT INPROGRESS";
            web["body"] ="Your compliant is inprogress. It will be resolved in next 24 hours. If the concern still remains unresolved,feel free to call us.";
            NotificationController.sendWebPushNotification(web);
  
            const emailData=[];
            emailData['usermail']=customer_id.email;
            emailData['type'] =config.UPDATE_SUPPORT;
            emailData['title']="COMPLAINT INPROGRESS";
            emailData['message']="Your compliant is inprogress. It will be resolved in next 24 hours. If the concern still remains unresolved,feel free to call us.";
            emailData['customerName']=customer_id.name;
            emailData['customerContact']=customer_id.contact;
            emailData['customerEmail']=customer_id.email;
            emailData['complaintStatus']=status;
            emailData['complaintProblem']=problem;
            emailData['complaintComment']=comment;
            NotificationController.sendMail(emailData);
          }
          res.json({status: true, message: 'Updated Successfully'});
        }
    });
  },
  async getSupportByCustomer(req, res, next) {
    let { customer_id} = req.query;
    try {
        const support = await Support.find({
            customer_id,
        }).populate('customer_id').populate('customer_car_id').populate('user_id').populate('locality_id');
        //const oneOrderItems = await OrderItems.find({ order_id: orderId });
        if (!support) {
            return next(CustomErrorHandler.notFound());
        }
        res.json({
            status: true,
            message: '',
            data: { support },
        });
    } catch (err) {
        return next(err);
    }
  },

async getSupportById(req, res, next) {
  let { _id} = req.query;
  try {
      const support = await Support.findOne({
          _id,
      }).populate('customer_id').populate('customer_car_id').populate('user_id').populate('locality_id');
      //const oneOrderItems = await OrderItems.find({ order_id: orderId });
      if (!support) {
          return next(CustomErrorHandler.notFound());
      }
      res.json({
          status: true,
          message: '',
          data: { support },
      });
  } catch (err) {
      return next(err);
  }
},
};

module.exports = userController;
