const mongoose = require("mongoose");
const express = require("express");
const schedule = require('node-schedule');
const app = express();
const CustomErrorHandler = require("../services/CustomErrorHandler");
const Feedback = require("../models/feedback");
const FeedbackRating = require("../models/feedbackRating");


const feedbackController = {

    async userFeedbackAndRating(req, res,next)  {
        try{
            console.log(req.body);
        const feedDataSubmit = new FeedbackRating({
            user_id: req.body.user_id,
            message: req.body.message,
            rating_count: req.body.rating_count,
        });
        const feedbackSubmit = await feedDataSubmit.save();
        
        res.json({ status: true, message: "Thank You For Feedback", data: feedbackSubmit });
        } catch (err) {
            return next(err);
          }
    },
    async feedback(req, res,next)  {
        try{
        const feedData = new Feedback({
            customer_id: req.body.customer_id,
            message: req.body.message,
            object_type: req.body.object_type,
            status: req.body.status,
            object_id: req.body.object_id,
            rating_count: req.body.rating_count,
        });
        const feedbackdetails = await feedData.save()
        res.json({ status: true, message: "Thank You For Feedback", data: feedbackdetails });
        } catch (err) {
            return next(err);
          }
    },
    
}
module.exports =feedbackController;