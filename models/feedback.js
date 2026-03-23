const mongoose = require("mongoose");
const customerId = require("./customer");

const feedSchecma = mongoose.Schema({
    customer_id:{
    type: mongoose.Schema.Types.ObjectId,
    ref: customerId,
    required: true 
    },

    message:String,

    object_type:{
        type: String,
        enum: ["order"],
        default: "order"
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    },
    object_id:{
        type: mongoose.Schema.Types.ObjectId
      },

    rating_count:{
        type: Number,
    },

    createdDate: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("feedback", feedSchecma);
// const feedModal = mongoose
//     .model('feeds', feedSchecma);