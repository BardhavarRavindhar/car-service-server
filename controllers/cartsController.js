const mongoose = require("mongoose");
const CustomErrorHandler = require("../services/CustomErrorHandler");
const models = require("../models");
const Cart = require("../models/carts");
const service_items = require("../models/service_item");

const cartsController = {
  async addProduct(req, res) {
    try{

    let{quantity,customerId,productId,selected_variant}=req.body;
    let selectedVariant = [];

    let filter={customerId:customerId,productId:productId};
    let findProduct = await Cart.findOne({"customerId":customerId,"productId":productId});

    selectedVariant.push(selected_variant);
    if(findProduct){
      // console.log("if: ", selected_variant.name);
      let variants = findProduct.selected_variant;
      variants.map((v) =>{
        selectedVariant.push(v);
        // if(v.name != selected_variant.name) {
        //   selectedVariant.push(v);
        // }
      })
      let quantityUpated = parseInt(findProduct.quantity);
      quantityUpated +=  1;
      let update={quantity:quantityUpated, selected_variant: selectedVariant};
      
      let UpdateCart = await Cart.findOneAndUpdate(filter, update);
      if(UpdateCart){
        res.json({ success: true, msg: "cart updated." });
      }
      else{
        res.json({ success: true, msg: "something else."  });
      }
    }else{
      // console.log("else: ");
    let product = new Cart({
      customerId,
      productId,
      quantity,
      selected_variant: selectedVariant
    })
    let result = await product.save();
    if(result){
      res.json({ success: true, msg: "Added to cart.", data:result });

    }
    else{
      res.json({ success: true, msg: "something else."  });

    }
    }
  }catch(err){
    console.log(err);
    return next(err);
  }

  },

  async UpdateProduct(req, res) {
    try {
      let product = req.params.id;
      console.log("update id");

      console.log(product);

      console.log(req.body.quantity);
      let quantity = req.body.quantity;
      let filter = { _id: product };
      let update = { quantity: quantity };
      let result = await Cart.findOneAndUpdate(filter, update);
      console.log(result);

      if (result) {
        res.json({ success: true, msg: "data updated." });
      } else {
        res.json({ success: true, msg: "Not update." });
      }
    } catch (err) {
      console.log(err);
      return next(err);
    }
  },

  async DeleteProduct(req, res, next) {
    let product = req.params.id;
    Cart.deleteOne({ _id: product }, function (err, data) {
      if (err) throw err;
      return res.json({
        status: true,
        message: "product Deleted successfully!!!",
        data: data,
      });
    });
  },

  async getProductsByUser(req, res, next) {
    const customerId = req.params.id;
    console.log(customerId);
    try {
      const myCarts = await Cart.find({ customerId: customerId }).populate(
        "productId"
      );
      if (!myCarts) {
        return next(CustomErrorHandler.notFound());
      }
      res.json({ status: true, message: "", data: { myCarts } });
    } catch (err) {
      return next(err);
    }
  },
  async getSuggestionProduct(req, res, next) {
    const customerId = req.params.id;
    
    console.log(customerId);
    try {
let finalProductList=[];
const customerProductId= await Cart.find({"customerId":customerId},{'productId':1});

if(customerProductId &&customerProductId.length>0){
let result = customerProductId.map(a => a.productId);
finalProductList= await service_items.find({"status":"active","type":"Product","_id":{$nin:result}})

}
else{
  finalProductList= await service_items.find({"status":"active","type":"Product"})

}
   return res.json({ success: true, msg: "Products found", data: finalProductList });


    //   const myCarts = await Cart
    //     .aggregate([
    //       { $match: { customerId:mongoose.Types.ObjectId( customerId)} },

    //       {
    //         $lookup: {
    //           from: "service_items",

    //           let: {
    //             cart_product_id: "$productId",
    //           },

    //           pipeline: [
    //             {
    //               $match: {
    //                 $expr: {
    //                   $and: [
    //                     {

    //                       $ne:[

    //                           '$_id','$$cart_product_id'

    //                       ]

    //                   },

    //                   {

    //                       $eq:[

    //                           '$status',

    //                           'active'

    //                       ]

    //                   },
    //                   {

    //                     $eq:[

    //                         '$type',

    //                         'Product'

    //                     ]

    //                 },

    //                     // {
    //                     //   $ne: ["$productId", "$$service_product_id"],
    //                     // },
    //                   ],
    //                 },
    //               },
    //             },
    //           ],

    //           as: "products",
    //         },
    //       },

    //       { $unwind: "$products" },
    //     ])
    //     .exec((err, products) => {
    //       if (products) {
    //         res.json({ success: true, msg: "Products found", data: products });
    //       } else {
    //         res.json({ success: false, msg: "No items found." });
    //       }
    //     });
    } catch (err) {
      return next(err);
    }
  },
};

module.exports = cartsController;
