const express  = require('express');
const app = express();
const router = express.Router();
const mongoose = require('mongoose');

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

use('/recover', async(req, res, next)=> {
    let data = req.body;
    
    // async updateCustomerDetails(req, res, next) {
    //   try{
    //     let customerId = req.params.id;
    //     let result = [];
    //     let { name, email, contact, role, user_id } = req.body;
    //     if ((!await User.exists({_id: user_id})) && (await User.exists({ contact: contact }) || await User.exists({ email: email }))) {
    //       return res.json({
    //         status: false, 
    //         message: "this contact and email cann't be modified",
    //         data: null,
    //       }); 
    //     }else if((!await Customer.exists({user_id: user_id})) && (await Customer.exists({ contact: contact }) || await Customer.exists({ email: email }))) {
    //       return res.json({
    //         status: false,
    //         message: "this contact and email cann't be modified",
    //         data: null,
    //       });
    //     }else{
    //       let details = Customer.findByIdAndUpdate(customerId, {
    //         name,
    //         email,
    //         contact,
    //         role,
    //       });
      
    //       let user = User.findOneAndUpdate(
    //         { _id: user_id },
    //         {
    //           name,
    //           email,
    //           contact,
    //           role,
    //         }
    //       );
      
    //       result.push(await details.exec());
    //       await user.exec();
    //       for (let i = 0; i < req.body.addresses.length; i++) {
    //         //console.log(req.body.addresses[i]);
    //         let {
    //           address,
    //           address_name,
    //           locality_id,
    //           status,
    //           object_id,
    //           customer_id,
    //           locality_name,
    //           tower,
    //         } = req.body.addresses[i];
    //         let customer_address;
    //         if (!req.body.addresses[i]._id) {
    //           customer_address = new CustomerAddress({
    //             customer_id: customerId,
    //             address: address,
    //             address_name: address_name,
    //             locality_id: locality_id,
    //             locality_name: locality_name == '' ? locality_id.name:locality_name,
    //             tower: tower,
    //             status: status,
    //             object_id: object_id,
    //             updated_by: user_id,
    //           });
    //           result.push(await customer_address.save());
    //         } else {
    //           customer_address = CustomerAddress.findByIdAndUpdate(
    //             req.body.addresses[i]._id,
    //             {
    //               customer_id: customerId,
    //               address: address,
    //               address_name: address_name,
    //               locality_id: locality_id,
    //               tower: tower,
    //               status: status,
    //               object_id: object_id,
    //               updated_by: user_id,
    //             }
    //           );
    //           result.push(await customer_address.exec());
    //         }
    //         //Addresses.push(customer_address);
    //       }
      
    //       for (let i = 0; i < req.body.cars.length; i++) {
    //         //console.log(req.body.addresses[i]);
    //         let {
    //           customer_id,
    //           car_model,
    //           car_id,
    //           color,
    //           comments,
    //           registration_number,
    //           parking_number,
    //           insurance_exp_date,
    //           pollution_exp_date,
    //           service_due_date,
    //           service_due_km,
    //           km_driven,
    //           tire_rotation_due_kms,
    //           image_path,
    //           status,
    //           object_id,
    //         } = req.body.cars[i];
    //         let customer_cars;
    //         if (!req.body.cars[i]._id) {
    //           customer_cars = new CustomerCars({
    //             customer_id: customerId,
    //             car_model,
    //             car_id,
    //             color,
    //             comments,
    //             registration_number,
    //             parking_number,
    //             insurance_exp_date,
    //             pollution_exp_date,
    //             service_due_date,
    //             service_due_km,
    //             km_driven,
    //             tire_rotation_due_kms,
    //             image_path,
    //             status,
    //             object_id: object_id,
    //             updated_by: user_id,
    //           });
    //           result.push(await customer_cars.save());
    //         } else {
    //           customer_cars = CustomerCars.findByIdAndUpdate(req.body.cars[i]._id, {
    //             customer_id: customerId,
    //             car_model,
    //             car_id,
    //             color,
    //             comments,
    //             registration_number,
    //             parking_number,
    //             insurance_exp_date,
    //             pollution_exp_date,
    //             service_due_date,
    //             service_due_km,
    //             km_driven,
    //             tire_rotation_due_kms,
    //             image_path,
    //             status,
    //             object_id: object_id,
    //             updated_by: user_id,
    //           });
    //           result.push(await customer_cars.exec());
    //         }
    //         //Cars.push(customer_cars);
    //       }
    //       return res.json({
    //         status: true,
    //         message: "data",
    //         data: result,
    //       });
    //     }
    //   }catch(e){
    //     res.json(e);
    //   }
    // },
   // async updateCustomerDetails(req, res, next) {
  //   let customerId = req.params.id;
  //   let result = [];
  //   let { name, email, contact, role, user_id } = req.body;
  //   let details = Customer.findByIdAndUpdate(customerId, {
  //     name,
  //     email,
  //     contact,
  //     role,
  //   });

  //   let user = User.findOneAndUpdate(
  //     { _id: user_id },
  //     {
  //       name,
  //       email,
  //       contact,
  //       role,
  //     }
  //   );

  //   result.push(await details.exec());
  //   await user.exec();
  //   for (let i = 0; i < req.body.addresses.length; i++) {
  //     //console.log(req.body.addresses[i]);
  //     let {
  //       address,
  //       address_name,
  //       locality_id,
  //       status,
  //       object_id,
  //       customer_id,
  //       locality_name,
  //       tower,
  //     } = req.body.addresses[i];
  //     let customer_address;
  //     if (!req.body.addresses[i]._id) {
  //       customer_address = new CustomerAddress({
  //         customer_id: customerId,
  //         address: address,
  //         address_name: address_name,
  //         locality_id: locality_id,
  //         locality_name: locality_name == '' ? locality_id.name:locality_name,
  //         tower: tower,
  //         status: status,
  //         object_id: object_id,
  //         updated_by: user_id,
  //       });
  //       result.push(await customer_address.save());
  //     } else {
  //       customer_address = CustomerAddress.findByIdAndUpdate(
  //         req.body.addresses[i]._id,
  //         {
  //           customer_id: customerId,
  //           address: address,
  //           address_name: address_name,
  //           locality_id: locality_id,
  //           tower: tower,
  //           status: status,
  //           object_id: object_id,
  //           updated_by: user_id,
  //         }
  //       );
  //       result.push(await customer_address.exec());
  //     }
  //     //Addresses.push(customer_address);
  //   }

  //   for (let i = 0; i < req.body.cars.length; i++) {
  //     //console.log(req.body.addresses[i]);
  //     let {
  //       customer_id,
  //       car_model,
  //       car_id,
  //       color,
  //       comments,
  //       registration_number,
  //       parking_number,
  //       insurance_exp_date,
  //       pollution_exp_date,
  //       service_due_date,
  //       service_due_km,
  //       km_driven,
  //       tire_rotation_due_kms,
  //       image_path,
  //       status,
  //       object_id,
  //     } = req.body.cars[i];
  //     let customer_cars;
  //     if (!req.body.cars[i]._id) {
  //       customer_cars = new CustomerCars({
  //         customer_id: customerId,
  //         car_model,
  //         car_id,
  //         color,
  //         comments,
  //         registration_number,
  //         parking_number,
  //         insurance_exp_date,
  //         pollution_exp_date,
  //         service_due_date,
  //         service_due_km,
  //         km_driven,
  //         tire_rotation_due_kms,
  //         image_path,
  //         status,
  //         object_id: object_id,
  //         updated_by: user_id,
  //       });
  //       result.push(await customer_cars.save());
  //     } else {
  //       customer_cars = CustomerCars.findByIdAndUpdate(req.body.cars[i]._id, {
  //         customer_id: customerId,
  //         car_model,
  //         car_id,
  //         color,
  //         comments,
  //         registration_number,
  //         parking_number,
  //         insurance_exp_date,
  //         pollution_exp_date,
  //         service_due_date,
  //         service_due_km,
  //         km_driven,
  //         tire_rotation_due_kms,
  //         image_path,
  //         status,
  //         object_id: object_id,
  //         updated_by: user_id,
  //       });
  //       result.push(await customer_cars.exec());
  //     }
  //     //Cars.push(customer_cars);
  //   }
  //   await res.json({
  //     status: true,
  //     message: "data",
  //     data: result,
  //   });
  //   /*try {
  //     CustomerAddress.updateMany(
  //       { user_id: customerId },
  //       Addresses,
  //       function (err, data1) {
  //         if (err) {
  //           res.json({
  //             status: true,
  //             message: err,
  //             data: err,
  //           });
  //         } else {
  //           CustomerCars.updateMany(
  //             { user_id: customerId },
  //             Cars,
  //             function (err, data2) {
  //               if (err) {
  //                 res.json({
  //                   status: true,
  //                   message: err,
  //                   data: err,
  //                 });
  //               } else {
  //                 res.json({
  //                   status: true,
  //                   message: "Data saved successfully",
  //                   data: { data1, data2 },
  //                 });
  //               }
  //             }
  //           );
  //         }
  //       }
  //     );
  //   } catch (e) {
  //     console.log(e);
  //   }*/
  // },



    //session.endSession();
    //console.log(Cars);
    /*
    const session = await mongoose.startSession();
    let result = [];

    await session.withTransaction(async () => {
      result.push(
        await CustomerAddress.insertMany(Addresses, { session: session })
      );
      result.push(await CustomerCars.insertMany(Cars, { session: session }));
      res.json({
        status: true,
        message: "Data saved successfully",
        data: { result },
      });
    });

    session.endSession();
   */
    //let error = [];
    //let response = [];

    //try {
    /*const result = await Promise.all([
        CustomerAddress.collection.insertMany(Addresses),
        CustomerCars.collection.insertMany(Cars),
      ]);
      const data = await Promise.all(result.map((r) => r.json()));
      res.json({
        status: true,
        message: "Data saved successfully",
        data: { data },
      });*/
    /*
      const result1 = await CustomerCars.collection.insertMany(Cars);
      const result2 = await CustomerAddress.collection.insertMany(Addresses);
      res.json({
        status: true,
        message: "Data saved successfully",
        data: { result1, result2 },
      });
    } catch (e) {
      res.json({
        status: false,
        message: e,
        data: { e },
      });
    }
    */
   
//     async addCustomer(req, res, next)
//   // new api add-customer
//   async addNewCustomer(req, res, next) {
//     try {
//       let { name, email, contact, role } = req.body;
//       let user_details;
//       let customer_details;
//       if (await User.exists({ contact: contact }) && await User.exists({ email: email })) {
//         return res.json({
//           status: false, 
//           message: "User exists with contact number and email",
//           data: null,
//         }); 
//       }
//       else if(await Customer.exists({ contact: contact }) && await User.exists({ email: email })) {
//         return res.json({
//           status: false,
//           message: "Customer exists with contact number and email",
//           data: null,
//         });
//       }
//       else {
//         const user = new User({
//           name,
//           email,
//           contact,
//           role,
//           password: await bcrypt.hash("12345678", 10),
//         });
//         user_details = await user.save();
//         console.log("uuuu", user_details);

//         if(user_details){
//           const customer = new Customer({
//             user_id: user_details._id,
//             name: name,
//             email: email,
//             contact: contact,
//             role: role,
//           });
//           customer_details = await customer.save();
//           if(customer_details){
//                  customer_details = await Customer.findOne({ email: email });
//       let ObjId = "jhhgjadgg";
//       let Addresses = [];
//       for (let i = 0; i < req.body.addresses.length; i++) {
//         //console.log(req.body.addresses[i]);
//         let { address, address_name, locality_id, locality_name, status, tower } =
//           req.body.addresses[i];
//         const customer_address = new CustomerAddress({
//           customer_id: customer_details._id,
//           address: address,
//           address_name: address_name,
//           locality_id: locality_id,
//           locality_name: locality_name,
//           tower: tower,
//           status: status,
//           object_id: ObjId,
//           created_by: customer_details._id,
//         });
//         Addresses.push(customer_address);
//       }
    
//       //console.log(Addresses);
//       let Cars = [];
//       for (let i = 0; i < req.body.cars.length; i++) {
//         //console.log(req.body.addresses[i]);
//         let {
//           car_model,
//           car_id,
//           color,
//           registration_number,
//           parking_number,
//           insurance_exp_date,
//           pollution_exp_date,
//           service_due_date,
//           service_due_km,
//           km_driven,
//           tire_rotation_due_kms,
//           image_path,
//           status,
//           comments,
//         } = req.body.cars[i];
//         const customer_cars = new CustomerCars({
//           customer_id: customer_details._id,
//           car_model: car_model._id,
//           car_id,
//           color,
//           registration_number,
//           comments,
//           parking_number,
//           insurance_exp_date,
//           pollution_exp_date,
//           service_due_date,
//           service_due_km,
//           km_driven,
//           tire_rotation_due_kms,
//           image_path,
//           status,
//           object_id: ObjId,
//           created_by: customer_details._id,
//         });
//         Cars.push(customer_cars);
//       }
//       CustomerAddress.collection.insertMany(Addresses, function (err, data1) {
//         if (err) {
//           res.json({
//             status: false,
//             message: "",
//             data: [],
//           });
//         } else {
//           CustomerCars.collection.insertMany(Cars, function (err, data2) {
//             if (err) {
//               res.json({
//                 status: false,
//                 message: "",
//                 data: [],
//               });
//             } else {
//               res.json({
//                 status: true,
//                 message: "Data saved successfully",
//                 data: { customer_details, data1, data2 },
//               });
//             }
//           });
//         }
//       });
//             // return res.json({
//             //   status: true,
//             //   message: "user added successfully",
//             //   data: customer_details
//             // });
//           }else{
//             const userDelete = await User.findOneAndDelete({_id: user_details._id});
//             return res.json({
//               status: false,
//               message: "Something went wrong! deleted",
//             });
//           }
//         }else{
//           return res.json({
//             status: false,
//             message: "Something went wrong! ",
//           });
//         }
        
//       }
      
//     } catch (e) {
//       // console.log(e);
//       res.json(e);
//     }
//   },

})