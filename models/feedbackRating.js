const mongoose = require("mongoose");

const feedBackRatingSchecma = mongoose.Schema({

    message:String,

    user_id:{
        type: String,
        required: true 
    },
    rating_count:{
        type: Number,
    },

    createdDate: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("feedbackrating", feedBackRatingSchecma);
// const feedModal = mongoose
//     .model('feeds', feedSchecma);