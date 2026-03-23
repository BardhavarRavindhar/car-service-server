let schedule = require('node-schedule');
let rule = new schedule.RecurrenceRule();

// your timezone
rule.tz = 'Asia/ Kolkata';

// runs at 15:00:00
rule.second = 0;
rule.minute = 0;
rule.hour = 15;

// schedule
schedule.scheduleJob(rule, function () {
  console.log('Hello World!');
});

// or
// later on
// var job_method_renew = renew.job;
// renew.cancel();
// var renew_new_job = schedule.scheduleJob(ruleRenew, job_method_renew);
const job = schedule.scheduleJob({hour: 14, minute: 30, dayOfWeek: 0}, function(){
  console.log('Time for tea!');
});

// or
var subs = schedule.scheduleJob('* * * * *', async function(){
  console.log("uu", user_details);
  if(user_details){
    const customer = new Customer({
      user_id: user_details._id,
      name: name,
      email: email,
      contact: contact,
      role: role,
    });
    let customer_details = await customer.save();
    if(customer_details){
      return res.json({
        status: true,
        message: "user added successfully",
        data: customer_details
      });
    }else{
      const userDelete = await User.findOneAndDelete({_id: user_details._id});
      return res.json({
        status: false,
        message: "Something went wrong! deleted",
      });
    }
  }else{
    // const userDelete = await User.findOneAndDelete({_id: user_details._id});
    return res.json({
      status: false,
      message: "Something went wrong! ",
    });
  }
  // else {
  //   const user = new User({
  //     name,
  //     email,
  //     contact,
  //     role,
  //     password: await bcrypt.hash("12345678", 10),
  //   });
  //   user_details = await user.save();
  //   console.log("uu", user_details);
  //   if(user_details){
  //     const customer = new Customer({
  //       user_id: user_details._id,
  //       name: name,
  //       email: email,
  //       contact: contact,
  //       role: role,
  //     });
  //     customer_details = await customer.save();
  //     if(customer_details){
  //       return res.json({
  //         status: true,
  //         message: "user added successfully",
  //         data: customer_details
  //       });
  //     }else{
  //       const userDelete = await User.findOneAndDelete({_id: user_details._id});
  //       return res.json({
  //         status: false,
  //         message: "Something went wrong! deleted",
  //       });
  //     }
  //   }else{
       
  //     // const userDelete = await User.findOneAndDelete({_id: user_details._id});
  //     return res.json({
  //       status: false,
  //       message: "Something went wrong! ",
  //     });
  //   }
    
    
  // }
  let emptyDataOrderId= [
    "62a0b3a484bccf3a1c105856",
    "62a0b54539a21862378a5632",
    "62a0b67839a21862378a567f",
    "62a1f2602c8cccdb10851789",
    "62a88fd83083c89a0710a3c3",
    "62a968263083c89a0710a5fd",
    "62b2f3148619867e37da2df6",
    "62b45f927e27e9c145d8aa50",
    "62b460667e27e9c145d8aafc",
    "62c33b12590554e744e76c58"
    ];
  let deleteOrderId = [
    "628743cdcda968045e2b87ab",
    "628743efcda968045e2b87ea",
    "6287440ccda968045e2b8818",
    "6287449bcda968045e2b8899",
    "6287452fcda968045e2b88d9",
    "62875f52cda968045e2b8f02",
    "62876553cda968045e2b904e",
    "628b278fad0e4565aae7b942",
    "628b2e92ad0e4565aae7bbf9",
    "628c70c0ad0e4565aae7c45a",
    "628c7156ad0e4565aae7c487",
    "628c73e9ad0e4565aae7c52a",
    "628c7471ad0e4565aae7c58b",
    "628c74efad0e4565aae7c5bf",
    "628c759cad0e4565aae7c5f0",
    "628c784cad0e4565aae7c635",
    "628c7927ad0e4565aae7c689",
    "628c7a14ad0e4565aae7c6e5",
    "628c7d2aad0e4565aae7c744",
    "628c7d95ad0e4565aae7c784",
    "628c7e4cad0e4565aae7c7c2",
    "628c7ea6ad0e4565aae7c7f1",
    "628c80e7ad0e4565aae7c904",
    "628c8206ad0e4565aae7c97e",
    "628c8470ad0e4565aae7c9ce",
    "628c8975ad0e4565aae7ca0b",
    "628c8acfad0e4565aae7ca38",
    "628c8ed6ad0e4565aae7caaf",
    "628c8feaad0e4565aae7cb01",
    "628c91e4ad0e4565aae7cb91",
    "628c924cad0e4565aae7cbc0",
    "628c92d1ad0e4565aae7cbf1",
    "628dc4e2291a59d28f5d85e7",
    "628dc609291a59d28f5d8632",
    "628dcefb291a59d28f5d878a",
    "628dcefb291a59d28f5d878c",
    "628dcefd291a59d28f5d879b",
    "628dcf05291a59d28f5d87ab",
    "628dd7cd291a59d28f5d8978",
    "628dd7e6291a59d28f5d89b5",
    "628de0d7291a59d28f5d8acd",
    "628dfd8bb1c7e2fe19d53677",
    "628f05a9b1c7e2fe19d54232",
    "628f05f4b1c7e2fe19d5427b",
    "628f06e1b1c7e2fe19d542cd",
    "628f2b69b1c7e2fe19d54b96",
    "628f2be2b1c7e2fe19d54bf0",
    "628f2f37b1c7e2fe19d54cab",
    "628f482bb1c7e2fe19d551a1",
    "628f4b10b1c7e2fe19d552e8",
    "628f5286b1c7e2fe19d55499",
    "628f55a5b1c7e2fe19d5556b",
    "628f5b15b1c7e2fe19d55601",
    "628f61eab1c7e2fe19d5579b",
    "62905d42b1c7e2fe19d55a6d",
    "6290604db1c7e2fe19d55ae5",
    "6290609db1c7e2fe19d55b31",
    "62907657b1c7e2fe19d55ea7",
    "62909dcbb1c7e2fe19d5611a",
    "6290ac79b1c7e2fe19d563fe",
    "6290acd0b1c7e2fe19d56427",
    "6290acd0b1c7e2fe19d5642a",
    "6290acd0b1c7e2fe19d5642d",
    "6290acd1b1c7e2fe19d56430",
    "6290acd2b1c7e2fe19d56448",
    "6290ad01b1c7e2fe19d5645f",
    "6290ad02b1c7e2fe19d56461",
    "6290ad02b1c7e2fe19d56464",
    "6290ad02b1c7e2fe19d56466",
    "6290ad03b1c7e2fe19d5647c",
    "6290ad05b1c7e2fe19d5648d",
    "6290ad05b1c7e2fe19d56490",
    "6290ad05b1c7e2fe19d56493",
    "6290ad2ab1c7e2fe19d564b1",
    "6290ad2ab1c7e2fe19d564b3",
    "6290ad2ab1c7e2fe19d564b7",
    "6290ad2bb1c7e2fe19d564bb",
    "6290ad2cb1c7e2fe19d564d7",
    "6290ad2cb1c7e2fe19d564de",
    "6290ad2cb1c7e2fe19d564e2",
    "6290ad2cb1c7e2fe19d564e4",
    "6290ad4fb1c7e2fe19d56507",
    "6290ad4fb1c7e2fe19d56509",
    "6290ad4fb1c7e2fe19d5650b",
    "6290ad4fb1c7e2fe19d5650d",
    "6290ad51b1c7e2fe19d56528",
    "6290ad53b1c7e2fe19d56537",
    "6290ad53b1c7e2fe19d5653a",
    "6290ad53b1c7e2fe19d5653c",
    "6290ad54b1c7e2fe19d56542",
    "6290ad55b1c7e2fe19d56558",
    "6290ad56b1c7e2fe19d56568",
    "6290ad56b1c7e2fe19d5656c",
    "6290ad56b1c7e2fe19d5656f",
    "6290ad56b1c7e2fe19d5657b",
    "6290ad58b1c7e2fe19d5658c",
    "6290ad58b1c7e2fe19d56595",
    "6290ad59b1c7e2fe19d5659a",
    "6290ad59b1c7e2fe19d565a6",
    "6290ad5ab1c7e2fe19d565ad",
    "6290ad5bb1c7e2fe19d565bb",
    "6290ad5cb1c7e2fe19d565c7",
    "6290ad5cb1c7e2fe19d565cf",
    "6290ad5cb1c7e2fe19d565d1",
    "6290ad5db1c7e2fe19d565e6",
    "6290ad66b1c7e2fe19d565fd",
    "6290ad66b1c7e2fe19d565ff",
    "6290ad67b1c7e2fe19d56601",
    "6290ad67b1c7e2fe19d56603",
    "6290ad69b1c7e2fe19d5661d",
    "6290ad6ab1c7e2fe19d56628",
    "6290ad6ab1c7e2fe19d5662d",
    "6290ad6ab1c7e2fe19d56631",
    "6290ad6bb1c7e2fe19d5663c",
    "6290ad6cb1c7e2fe19d5664e",
    "6290ad6db1c7e2fe19d5665b",
    "6290ad6eb1c7e2fe19d5665d",
    "6290ad71b1c7e2fe19d56679",
    "6290ad71b1c7e2fe19d5667d",
    "6290ad71b1c7e2fe19d5667b",
    "6290ad72b1c7e2fe19d56682",
    "6290ad73b1c7e2fe19d56698",
    "6290ad73b1c7e2fe19d566a2",
    "6290ad74b1c7e2fe19d566b1",
    "6290ad74b1c7e2fe19d566ad",
    "6290ad75b1c7e2fe19d566c9",
    "6290ad76b1c7e2fe19d566cd",
    "6290ad75b1c7e2fe19d566cb",
    "6290ad76b1c7e2fe19d566cf",
    "6290ad77b1c7e2fe19d566e8",
    "6290ad78b1c7e2fe19d566f9",
    "6290ad78b1c7e2fe19d566fe",
    "6290ad78b1c7e2fe19d566fc",
    "6290ad79b1c7e2fe19d5670b",
    "6290ad79b1c7e2fe19d56711",
    "6290ad7bb1c7e2fe19d56727",
    "6290ad7bb1c7e2fe19d56729",
    "6290ad86b1c7e2fe19d5673d",
    "6290ad86b1c7e2fe19d56742",
    "6290ad87b1c7e2fe19d56748",
    "6290ad87b1c7e2fe19d5674b",
    "6290adadb1c7e2fe19d5676d",
    "6290adadb1c7e2fe19d56770",
    "6290adaeb1c7e2fe19d56773",
    "6290adaeb1c7e2fe19d56776",
    "6290adb1b1c7e2fe19d56792",
    "6290adb1b1c7e2fe19d56796",
    "6290adb2b1c7e2fe19d5679c",
    "6290adb2b1c7e2fe19d567a1",
    "6290adb3b1c7e2fe19d567b6",
    "6290adb4b1c7e2fe19d567c5",
    "6290adb4b1c7e2fe19d567c8",
    "6290adb4b1c7e2fe19d567cb",
    "6290ade0b1c7e2fe19d567e9",
    "6290ade0b1c7e2fe19d567eb",
    "6290ade0b1c7e2fe19d567ef",
    "6290ade1b1c7e2fe19d567f6",
    "6290ade3b1c7e2fe19d56811",
    "6290ade3b1c7e2fe19d56814",
    "6290ade3b1c7e2fe19d56816",
    "6290ade3b1c7e2fe19d5681c",
    "6290adedb1c7e2fe19d5683b",
    "6290adedb1c7e2fe19d5683d",
    "6290adedb1c7e2fe19d56840",
    "6290adeeb1c7e2fe19d5684d",
    "6290adeeb1c7e2fe19d56852",
    "6290adefb1c7e2fe19d56868",
    "6290adf0b1c7e2fe19d5686d",
    "6290adf1b1c7e2fe19d56871",
    "6290adf3b1c7e2fe19d5688a",
    "6290adf3b1c7e2fe19d5688e",
    "6290adf3b1c7e2fe19d5688c",
    "6290adf4b1c7e2fe19d56896",
    "6290adf6b1c7e2fe19d568b2",
    "6290adf6b1c7e2fe19d568b4",
    "6290adf7b1c7e2fe19d568b7",
    "6290adf7b1c7e2fe19d568ba",
    "6290ae02b1c7e2fe19d568db",
    "6290ae03b1c7e2fe19d568e6",
    "6290ae03b1c7e2fe19d568e8",
    "6290ae03b1c7e2fe19d568ea",
    "6290ae36b1c7e2fe19d5690c",
    "6290ae36b1c7e2fe19d5690f",
    "6290ae36b1c7e2fe19d56914",
    "6290ae36b1c7e2fe19d56912",
    "6290ae38b1c7e2fe19d5692c",
    "6290ae38b1c7e2fe19d5693d",
    "6290ae39b1c7e2fe19d56941",
    "6290ae39b1c7e2fe19d56946",
    "6290ae39b1c7e2fe19d5694b",
    "6290ae3bb1c7e2fe19d56960",
    "6290ae3bb1c7e2fe19d5696a",
    "6290ae3cb1c7e2fe19d56972",
    "6290ae3cb1c7e2fe19d56979",
    "6290ae3cb1c7e2fe19d5697b",
    "6290ae3eb1c7e2fe19d56991",
    "6290ae3eb1c7e2fe19d569a1",
    "6290ae3fb1c7e2fe19d569a6",
    "6290ae3fb1c7e2fe19d569a8",
    "6290ae3fb1c7e2fe19d569ad",
    "6290ae41b1c7e2fe19d569c0",
    "6290ae42b1c7e2fe19d569cf",
    "6290ae42b1c7e2fe19d569d7",
    "6290ae42b1c7e2fe19d569d5",
    "6290ae43b1c7e2fe19d569e4",
    "6290af52b1c7e2fe19d56a13",
    "6290af52b1c7e2fe19d56a15",
    "6290af52b1c7e2fe19d56a18",
    "6290af53b1c7e2fe19d56a23",
    "6290af55b1c7e2fe19d56a39",
    "6290af55b1c7e2fe19d56a3d",
    "6290af57b1c7e2fe19d56a48",
    "6290af56b1c7e2fe19d56a46",
    "6290af59b1c7e2fe19d56a62",
    "6290af59b1c7e2fe19d56a65",
    "6290af5ab1c7e2fe19d56a6e",
    "6290af5ab1c7e2fe19d56a70",
    "6290af5fb1c7e2fe19d56a89",
    "6290af60b1c7e2fe19d56a90",
    "6290af60b1c7e2fe19d56a95",
    "6290af61b1c7e2fe19d56a98",
    "6290af95b1c7e2fe19d56ab6",
    "6290af96b1c7e2fe19d56abf",
    "6290af96b1c7e2fe19d56ac1",
    "6290af96b1c7e2fe19d56ac3",
    "6290afaab1c7e2fe19d56ae0",
    "6290afaab1c7e2fe19d56ae7",
    "6290b10fb1c7e2fe19d56b2f",
    "6290b167b1c7e2fe19d56b43",
    "6290b1d7b1c7e2fe19d56b57",
    "6290b231b1c7e2fe19d56b6b",
    "6290b239b1c7e2fe19d56b75",
    "6290b23fb1c7e2fe19d56b7f",
    "6290b29eb1c7e2fe19d56b9b",
    "6290b2a6b1c7e2fe19d56ba5",
    "6290b2bab1c7e2fe19d56bb3",
    "6290b2beb1c7e2fe19d56bbd",
    "6290b2e5b1c7e2fe19d56be3",
    "6290b31fb1c7e2fe19d56c05",
    "6290b35fb1c7e2fe19d56c15",
    "6290b398b1c7e2fe19d56c27",
    "6290b3a6b1c7e2fe19d56c31",
    "6290b3b2b1c7e2fe19d56c3b",
    "6290b3d7b1c7e2fe19d56c4b",
    "6290b640b1c7e2fe19d56cd0",
    "6290ba74b1c7e2fe19d56d72",
    "6290d6f4b1c7e2fe19d56e92",
    "6290d72bb1c7e2fe19d56ebd",
    "6290d74bb1c7e2fe19d56ee1",
    "6291be5ab1c7e2fe19d5770b",
    "62ab2a28688ff9a62e4e589d",
    "62ab2b07688ff9a62e4e5916",
    "62ab2f3e688ff9a62e4e5a22",
    "62ab4e30688ff9a62e4e5d7f",
    "62ab4e5f688ff9a62e4e5da6",
    "62ab4e7a688ff9a62e4e5dcc",
    "62ab4e90688ff9a62e4e5de9",
    "62ab4e9c688ff9a62e4e5df5",
    "62ab4f1f688ff9a62e4e5e0b",
    "62ab4f91688ff9a62e4e5e1b",
    "62af8543880101c2d75f7a58",
    "62af8567880101c2d75f7a9d",
    "62af857c880101c2d75f7abb",
    "62af85eb880101c2d75f7b3f",
    "62b165df880101c2d75f7fc9",
    "62b19972880101c2d75f8a32",
    "62b1a3f3880101c2d75f8b2d"
    ];
    var currentDate = new Date();
    // console.log('current date ',  currentDate);
    for(let i=5;i>=0;i--){
      if(i==5){
        console.log("matched 5");
        var afterExpiry = moment().add(i,'days').toISOString();
        console.log('renew: ', afterExpiry);
        let subscription = await Subscription.find({
          $and: [
            { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
            { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
        ]
        }).populate('user_id');
       if(subscription){
        console.log("sub 5");
          subscription.map( async(sub) => {
            let userId = sub.user_id;
            const data = [];
            data["userId"] = userId.user_id;
            data["type"] = config.RENEW_SUBSCRIPTION;
            data["title"] = "RENEW SUBSCRIPTION";
            data["message"] = "Your subscription is about to expire! only 5 days left ";
            data["order_id"] = sub._id;
            // NotificationController.sendNotification(data);
          })
       }
      }else if(i==3){
        console.log("matched 3");
        var afterExpiry = moment().add(i,'days').toISOString();
        console.log('renew: ', afterExpiry);
        let subscription = await Subscription.find({
          $and: [
            { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
            { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
        ]
        }).populate('user_id');
       if(subscription){
        console.log("sub 3");
          subscription.map( async(sub) => {
            let userId = sub.user_id;
            const data = [];
            data["userId"] = userId.user_id;
            data["type"] = config.RENEW_SUBSCRIPTION;
            data["title"] = "RENEW SUBSCRIPTION";
            data["message"] = "Your subscription is about to expire! only 3 days left";
            data["order_id"] = sub._id;
            // NotificationController.sendNotification(data);
          })
       }
      }else if(i==1){
        console.log("matched 1"); 
        var afterExpiry = moment().add(i,'days').toISOString();
        console.log('renew: ', afterExpiry);
        let subscription = await Subscription.find({
          $and: [
            { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
            { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
            { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
        ]
        }).populate('user_id');
       if(subscription){
        console.log("sub 1");
          subscription.map( async(sub) => {
            let userId = sub.user_id;
            const data = [];
            data["userId"] = userId.user_id;
            data["type"] = config.RENEW_SUBSCRIPTION;
            data["title"] = "RENEW SUBSCRIPTION";
            data["message"] = "Your subscription is about to expire! only 1 days left";
            data["order_id"] = sub._id;
            // NotificationController.sendNotification(data);
          })
       }
      }
    }
  
    // for(let i=5;i>=0;i--){
    //   if(i==5){
    //     console.log("matched 5");
    //     var afterExpiry = moment().add(i,'days').toISOString();
    //     console.log('renew: ', afterExpiry);
    //     let subscription = await Subscription.find({
    //       $and: [
    //         { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
    //         { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
    //         { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
    //     ]
    //     }).populate('user_id');
    //    if(subscription){
    //       subscription.map( async(sub) => {
    //         let userId = sub.user_id;
    //         const data = [];
    //         data["userId"] = userId.user_id;
    //         data["type"] = config.SUBSCRIPTION_EXPIRY;
    //         data["title"] = "SUBSCRIPTION EXPIRY";
    //         data["message"] = "Your subscription is expired!";
    //         data["order_id"] = sub._id;
    //         NotificationController.sendNotification(data);
    //       })
    //    }
    //   }else if(i==3){
    //     console.log("matched 3");
    //     var afterExpiry = moment().add(i,'days').toISOString();
    //     console.log('renew: ', afterExpiry);
    //     let subscription = await Subscription.find({
    //       $and: [
    //         { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
    //         { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
    //         { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
    //     ]
    //     }).populate('user_id');
    //    if(subscription){
    //       subscription.map( async(sub) => {
    //         let userId = sub.user_id;
    //         const data = [];
    //         data["userId"] = userId.user_id;
    //         data["type"] = config.SUBSCRIPTION_EXPIRY;
    //         data["title"] = "SUBSCRIPTION EXPIRY";
    //         data["message"] = "Your subscription is expired!";
    //         data["order_id"] = sub._id;
    //         NotificationController.sendNotification(data);
    //       })
    //    }
    //   }else if(i==1){
    //     console.log("matched 1"); 
    //     var afterExpiry = moment().add(i,'days').toISOString();
    //     console.log('renew: ', afterExpiry);
    //     let subscription = await Subscription.find({
    //       $and: [
    //         { $expr: { $gt: [{ "$arrayElemAt": ["$date.end_date", -1] }, currentDate] } },
    //         { $expr: { $lte: [{ "$arrayElemAt": ["$date.end_date", -1] }, afterExpiry] } },
    //         { $expr: { $eq: [{ "$arrayElemAt": ["$date.payment_status", -1] }, 'Pending'] } }
    //     ]
    //     }).populate('user_id');
    //    if(subscription){
    //       subscription.map( async(sub) => {
    //         let userId = sub.user_id;
    //         const data = [];
    //         data["userId"] = userId.user_id;
    //         data["type"] = config.SUBSCRIPTION_EXPIRY;
    //         data["title"] = "SUBSCRIPTION EXPIRY";
    //         data["message"] = "Your subscription is expired!";
    //         data["order_id"] = sub._id;
    //         NotificationController.sendNotification(data);
    //       })
    //    }
    //   }
    // }
    
   subs.cancel();
  });