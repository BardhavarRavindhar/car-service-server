const https = require('https');
/*
* import checksum generation utility
* You can get this utility from https://developer.paytm.com/docs/checksum/
*/
const paytmchecksum = require('./paytmchecksum');

var paytmParams = {};
let orderId = "633173168528e00c2c6a8e30";
paytmParams.body = {
    "requestType"   : "Payment",
    "mid"           : "fuGASe51625751135224",
    "websiteName"   : "CARNEWEB",
    "orderId"       : orderId,
    "callbackUrl"   : `https://securegw-stage.paytm.in/theia/paytmCallback?ORDER_ID=${orderId}`,
    "txnAmount"     : {
        "value"     : "1.00",
        "currency"  : "INR",
    },
    "userInfo"      : {
        "custId"    : "6222eb10f39fa5aa1aa2f77a",
    },
};

/*
* Generate checksum by parameters we have in body
* Find your Merchant Key in your Paytm Dashboard at https://dashboard.paytm.com/next/apikeys 
*/
const checksum =  paytmchecksum.generateSignature(JSON.stringify(paytmParams.body), "2qUztfELxUTolbLr");

paytmParams.head = {
    "signature"    : checksum
};

var post_data = JSON.stringify(paytmParams);

var options = {

    /* for Staging */
    hostname: 'securegw.paytm.in',

    /* for Production */
    // hostname: 'securegw.paytm.in',

    port: 443,
    path: `/theia/api/v1/initiateTransaction?mid=YOUR_MID_HERE&orderId=${orderId}`,
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': post_data.length
    }
};

var response = "";
var post_req = https.request(options, function(post_res) {
    post_res.on('data', function (chunk) {
        response += chunk;
    });

    post_res.on('end', function(){
        console.log('Response: ', response);
    });
});

post_req.write(post_data);
post_req.end();


// .then(function(checksum){

//     paytmParams.head = {
//         "signature"    : checksum
//     };

//     var post_data = JSON.stringify(paytmParams);

//     var options = {

//         /* for Staging */
//         hostname: 'securegw.paytm.in',

//         /* for Production */
//         // hostname: 'securegw.paytm.in',

//         port: 443,
//         path: `/theia/api/v1/initiateTransaction?mid=YOUR_MID_HERE&orderId=${orderId}`,
//         method: 'POST',
//         headers: {
//             'Content-Type': 'application/json',
//             'Content-Length': post_data.length
//         }
//     };

//     var response = "";
//     var post_req = https.request(options, function(post_res) {
//         post_res.on('data', function (chunk) {
//             response += chunk;
//         });

//         post_res.on('end', function(){
//             console.log('Response: ', response);
//         });
//     });

//     post_req.write(post_data);
//     post_req.end();

// });


/*************/
// let checksum = await PaytmChecksum.generateSignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_KEY);
          // console.log("checksum....", checksum)

          // var verifyChecksum =  PaytmChecksum.verifySignature(JSON.stringify(paytmParams.body), config.PAYTM_MERCHANT_KEY, checksum);

          // if(verifyChecksum){
          //   paytmParams.head = {
          //     "signature"    : checksum
          //   };
          //   console.log("***paytmParams***", paytmParams);
          //   var post_data = JSON.stringify(paytmParams);

          //   var options = {
          //     /* for Staging */
          //     hostname: 'securegw-stage.paytm.in',
          //     /* for Production */
          //     // hostname: 'securegw.paytm.in',
          //     port: 443,
          //     path: `/theia/api/v1/initiateTransaction?mid=${config.PAYTM_MERCHANT_ID}&orderId=${orderId}`,
          //     method: 'POST',
          //     headers: {
          //         'Content-Type': 'application/json',
          //         'Content-Length': post_data.length
          //     }
          //   };

          //   var response = "";
          //   var post_req = https.request(options, function(post_res) {
          //     // console.log("**post_req..", post_req);
          //       post_res.on('data', function (chunk) {
          //           response += chunk;
          //       });
          //       post_res.on('end', function(){
          //           console.log('Response: ', response);
          //       });
          //   });
        
          //   post_req.write(post_data);

          //   console.log("verifySignature Returns: *****************88888" , verifyChecksum);
            // const data = [];
            // data["userId"] = userId;
            // data["type"] = config.CREATE_ORDER;
            // data["title"] = "WELCOME ON BOARD";
            // data['payment_status'] = payment_status;
            // data["message"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
            // data["order_id"] = orderId;
            // // NotificationController.sendNotification(data);
  
            // const web = [];
            // web["userId"] = userId;
            // web["type"] = config.CREATE_ORDER;
            // web["title"] = "NEW ORDER";
            // web['payment_status'] = payment_status;
            // web["body"] ="For subscription --- Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂";
            // web["order_id"] = orderId;
            // // NotificationController.sendWebPushNotification(web);
  
            // const emailData=[];
            // emailData['userEmail']=userId.email;
            // emailData['type'] = config.CREATE_ORDER;
            // emailData['title']="WELCOME ON BOARD";
            // emailData['message']='Congratulations on availing our services and choosing us as your Cleaning & Care partner. HAPPY CLEANING🙂🙂';
            // emailData['order_id']=orderId;
            // emailData['order_amount'] = order_amount;
            // emailData['order_type'] = 'subscription';
            // emailData['payment_status'] = payment_status;
            // emailData['customerName']=customerId.name;
            // emailData['customerContact']=customerId.contact;
            // emailData['customerEmail']=customerId.email;
            // // NotificationController.sendMail(emailData);
  
            // // name = "order"
            // // socketService.newOrderDetails(name);
  
            // // name = "subscription";
            // // socketService.newSubscriptionDetails(name);
            
          //    res.json({
          //     status: true,
          //     message: "Order created successfully",
          //     data: order_details,
          //     checksum: checksum,
          //     response: response
          //   });

          //   post_req.end();
          // }