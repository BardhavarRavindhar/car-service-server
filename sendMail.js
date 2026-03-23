
var admin = require("firebase-admin");

var serviceAccount = require("./service-account.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
//   databaseURL: "<your database URL here>"
});

var registrationToken = [
  "e-MGFDrdy2iX8v5dDoHYWe:APA91bHvyhuVTw3HKwdscIzKSRXjDGtftlCU1EEKcwqPwevShEsHr-F7kSqPqX1UmF7KSlUlqEIRLoQ625vlksL1yfxL99ehS2qwe84l3eXyu2JmSoqRmqWnylCvnRzq9Y24q2XOYzmU",
  "e-MGFDrdy2iX8v5dDoHYWe:APA91bHE8fyNhoU1aSrBfRtbMCt8Lw8vc2LCYwlLc0OQ2duz7iycBTgM4iNbWxRcECgwPIq32fNGprR9w8f7LZdD85HjIpHFdta5RxmWkGu1KFXcRb9XirM1Q9Dt7J9JLoY5hYzLJ793",
  "e-MGFDrdy2iX8v5dDoHYWe:APA91bGHxOCx30JbBhh8TL4yjQBfd7sYWLmd-D0ruhCft4Hxq2zq1P1XR4AetXMaAemKZruwB76eIDDKstMV4R5cAaWrjZqofNILZZM2D2IOi3UkAL0kFySCYNL2ujBH-sOX7927B4pM",
  "e-MGFDrdy2iX8v5dDoHYWe:APA91bFAb3CUPQ0jLnmT8KkQP9zOpOvqL9GRq595GH7AnZaPC5ZvC7YuKd0oqBEaGJQgwKRdXX3UxImF4TSlkBtWJBQUIcadh8TlyLna2bz9FPEy0ah2gguvVr-Qsv91ajCNQrBIfgfA"
];

var payload = {
    notification: {
      title: "This is a Notification",
      body: "This is the body of the notification message."
    }
  };
  
   var options = {
    priority: "high",
    timeToLive: 60 * 60 *24
  };

admin.messaging().sendToDevice(registrationToken, payload, options)
.then(function(response) {
  console.log("Successfully sent message:", response);
})
.catch(function(error) {
  console.log("Error sending message:", error);
});

async testingPaytmTokenGenerate(req, res, next) {
    
  /*
   * import checksum generation utility
   * You can get this utility from https://developer.paytm.com/docs/checksum/
   */

  let newOrderId = "ORDER_" + new Date().getTime();
  let newCustId = "CUST_" + new Date().getTime();
  var paytmParams = {};

  paytmParams.body = {
    requestType: "Payment",
    mid: "fuGASe51625751135224",
    websiteName: "WEBSTAGING",
    orderId: newOrderId,
    callbackUrl: `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
    txnAmount: {
      value: "1.00",
      currency: "INR",
    },
    userInfo: {
      custId: newCustId,
    },
  };
  PaytmChecksum.generateSignature(
    JSON.stringify(paytmParams.body),
    config.PAYTM_MERCHANT_KEY
  ).then(function (checksum) {
    paytmParams.head = {
      signature: checksum,
    };

    var post_data = JSON.stringify(paytmParams);

    var options = {
      /* for Staging */
      hostname: "securegw-stage.paytm.in",
      /* for Production */
      // hostname: 'securegw.paytm.in',

      port: 443,
      path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": post_data.length,
      },
    };

    var response = "";
    var post_req = https.request(options, function (post_res) {
      post_res.on("data", function (chunk) {
        response += chunk;
      });

      post_res.on("end", function () {
        console.log("Response: ", response);
        res.json({
          status: true,
          message: "Paytm Token Generated successfully",
          data: newOrderId,
          response: JSON.parse(response),
        });
      });
    });

    post_req.write(post_data);
    post_req.end();
  });
},
async onlinePaytmTokenGenerate(req, res, next) {
  
  /*
   * import checksum generation utility
   * You can get this utility from https://developer.paytm.com/docs/checksum/
   */

  let newOrderId = "ORDER_" + new Date().getTime();
  var paytmParams = {};

  paytmParams.body = {
    requestType: "Payment",
    mid: "zFeQit15584382040284",
    websiteName: "WEBSTAGING",
    orderId: newOrderId,
    callbackUrl: `https://securegw.paytm.in/theia/paytmCallback?ORDER_ID=${newOrderId}`,
    txnAmount: {
      value: "1.00",
      currency: "INR",
    },
    userInfo: {
      custId: "CUST_789456",
    },
  };

  /*
   * Generate checksum by parameters we have in body
   * Find your Merchant Key in your Paytm Dashboard at https://dashboard.paytm.com/next/apikeys
   */
  PaytmChecksum.generateSignature(
    JSON.stringify(paytmParams.body),
    config.PAYTM_MERCHANT_KEY
  ).then(function (checksum) {
    paytmParams.head = {
      signature: checksum,
    };

    var post_data = JSON.stringify(paytmParams);

    var options = {
      /* for Staging */
      // hostname: "securegw-stage.paytm.in",
      /* for Production */
      hostname: 'securegw.paytm.in',

      port: 443,
      path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${newOrderId}`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": post_data.length,
      },
    };

    var response = "";
    var post_req = https.request(options, function (post_res) {
      post_res.on("data", function (chunk) {
        response += chunk;
      });

      post_res.on("end", function () {
        console.log("Response: ", response);
        res.json({
          status: true,
          message: "Paytm Token Generated successfully",
          data: newOrderId,
          response: JSON.parse(response),
        });
      });
    });

    post_req.write(post_data);
    post_req.end();
  });
},




















// const nodemailer = require("nodemailer");
// const schedule = require('node-schedule');

// var mail = schedule.scheduleJob('* * * * *', async function(){
//     const emailData=[];
//     emailData['usermail']="premsing2006@gmail.com";
//     emailData['order_id']=null
//     emailData['type'] = null;
//     emailData['title']='SERVICES START MESSAGE';
//     emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner.Any concern raised will be resolved in 24 hours.HAPPY CLEANING🙂🙂';
//     sendMail(emailData);
//     mail.cancel();
// });

// // async..await is not allowed in global scope, must use a wrapper
// async function sendMail(emailData) {
//   // Generate test SMTP service account from ethereal.email
//   // Only needed if you don't have a real mail account for testing
//   let testAccount = await nodemailer.createTestAccount();

//   // create reusable transporter object using the default SMTP transport
//   let transporter = nodemailer.createTransport({
//     host: "smtp.ethereal.email",
//     port: 587,
//     secure: false, // true for 465, false for other ports
//     auth: {
//       user: testAccount.user, // generated ethereal user
//       pass: testAccount.pass, // generated ethereal password
//     },
//   });

//   // send mail with defined transport object
//   let info = await transporter.sendMail({
//     from: '"Fred Foo 👻" <foo@example.com>', // sender address
//     to: "bar@example.com, baz@example.com", // list of receivers
//     subject: "Hello ✔", // Subject line
//     text: "Hello world?", // plain text body
//     html: "<b>Hello world?</b>", // html body
//   });

//   console.log("Message sent: %s", info.messageId);
//   // Message sent: <b658f8ca-6296-ccf4-8306-87d57a0b4321@example.com>

//   // Preview only available when sending through an Ethereal account
//   console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
//   // Preview URL: https://ethereal.email/message/WaQKMgKddxQDoou...
// }
// let array = [{"name":"sassws"},{"name":"test 1"}];
// let newArray = json.parse(array);
// console.log(newArray);