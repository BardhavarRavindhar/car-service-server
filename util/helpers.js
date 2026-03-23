
// const serverConfig = require("../config");
const unirest = require("unirest");


module.exports = function () {



    const generateOTP = (length = 6) => {
        return Math.floor(100000 + Math.random() * 900000);
    }

    const sendFast2SMS = async (otpMsg, contact) =>{
        

        var req = unirest("POST", "https://www.fast2sms.com/dev/bulkV2");
        
        req.headers({
          "authorization": "gHG1F9ywiqbMn5JvE3uSXZl2afpUCkdKsBRe4oIYQxLj0Thm6tToJrYRi6GvUgfDtVwB79zQ2nS0XlAO"
        });
        
        req.form({
            "sender_id": "Gigie",
            "message": otpMsg,
            "route": "v3",
            "numbers": contact,
          });
        
        req.end(function (res) {
          if (res.error) throw new Error(res.error);
        
          console.log(res.body);
        });
    }


    // const sendSMS = async (msg, numbers) => {
    //     var https = require("https");
    //     var urlencode = require("urlencode");
    //     console.log("helpers => sendSMS");
    //     console.log("numbers", numbers);
    //     var apikey = serverConfig.apikey;
    //     msg= msg.replace(/\s+/g,'')
    //     var sender = serverConfig.sender;


    //     var number = urlencode(numbers);
    //     // var apikey = urlencode("MzM1Mjc1MzY1NTQzNGE1ODZmNjk2NzZmNmU0MzQ4NTc=");
    //     // var sender = urlencode("XAPHAL ");
    //     var data =
    //         "apikey=" +
    //         apikey +
    //         "&numbers=" +
    //         number +
    //         "&sender=" +
    //         sender +
    //         "&message=" +
    //         msg;

    //     console.log(data);
    //     var options = {
    //         host: "api.textlocal.in",
    //         path: "/send?" + data,
    //     };

    //     // var options =
    //     //   "https://api.textlocal.in/send/?apikey=MzM1Mjc1MzY1NTQzNGE1ODZmNjk2NzZmNmU0MzQ4NTc=&numbers=919958385500&sender=XAPHAL&message=Hi%20x,%20your%20login%20OTP%20for%20Xaphal%20is%20x%20Team%20Xaphal";

    //     callback = function (response) {
    //         var str = "";

    //         //another chunk of data has been recieved, so append it to `str`
    //         response.on("data", function (chunk) {
    //             str += chunk;
    //         });
    //         //the whole response has been recieved, so we just print it out here
    //         response.on("end", function () {
    //             console.log(str);
    //         });
    //     };

    //     //console.log('hello js'))
    //     https.request(options, callback).end();
    // }

    return {
        generateOTP,
        // sendSMS,
        sendFast2SMS
    }
}
