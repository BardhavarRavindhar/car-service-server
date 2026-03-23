const schedule = require('node-schedule');


// -----------------every 2sec
// var job = schedule.scheduleJob('*/2 * * * * *', function(){
//   console.log('Your scheduleJob!');
// });

// ---------------- at particular date and time
// const someDate = new Date("2022-07-18T12:46:42+5:30")
// var job = schedule.scheduleJob(someDate, function(){
//   console.log('Your scheduleJob!');
// });

//----------------- on every monday morning
// var job = schedule.scheduleJob('*/2 */7 * * */1', function(){
//   console.log('Your scheduleJob!');
//   // job.cancel()
// });
//---------------- daily on 15th and 25th of every month 7a.m
// var job = schedule.scheduleJob('* * */7 */15,25 * *', function(){
//   console.log('Your scheduleJob!');
//   job.cancel()
// });

// const job4 = schedule.scheduleJob({hour: 8, minute:39, date:(15,19,25)}, function(){
//   console.log('Your scheduleJob!');
// });

// -------------- start every day at 7 a.m
// const rule = new schedule.RecurrenceRule();
// rule.hour = 7;
// rule.minute = 1;
// rule.tz = 'Etc/UTC';
// ---------------------------- every Monday at 7:00am: 
const job1 = schedule.scheduleJob({hour: 3, minute:1, dayOfWeek: 1}, function(){
  console.log('Your scheduleJob!');
});
// ---------------------------- every 10th of month at 7:00am: 
// const job2 = schedule.scheduleJob({hour: 7, minute:0, date:10}, function(){
//   console.log('Your scheduleJob!');
// });
// // ---------------------------- every 10th of month at 7:00am: 
// const job3 = schedule.scheduleJob({hour: 7, minute:0, date:10}, function(){
//   console.log('Your scheduleJob!');
// });

// var FCM = require('fcm-node');    
// const deviceToken = "e8jfNtl6RdaqUP9OcNdm1v:APA91bEYECKMBk_qbCOqP6aO46BbOT2C-KbVLVzC7p-hMOU8klTrIs2-TxtFFsGO-EGrQ3qbaz1_ZGm6qNkIThwy5LEGopWDXEg7Xq5IArsQj9Jf__pvMDI67CimeTYaFLXadgCLA1bN";
// // var serverKey ="AAAAIIteK20:APA91bGEAb_wcs8lk6Pdmisr4fxJ8r6kJRFWtaicR1x7BkdmaYzj_MXQZdCvowOXU5CCbSdMmR-HHDnWKS34EsK77M8vYeE4LQYbPb9_YblrcXHdxFtw1kAjc6YqOqlRPwfxYwNNyGu_";
// var serverKey = "AAAAUmGDNwI:APA91bFERaE_hZ26kFA5XIOfsdK9bfAmA5ACSM_F7QdocFSHjp-HnS89gjp7ESeosf7VDYyw26qR-JTy6N3xigrLUKgjGeUwpUuC19HOxo1tlJlneAXL2cemTbKFyx9jhNU8NCP15xh8";
// var fcm = new FCM(serverKey);
//       var message = {
//         to: deviceToken,
//         notification: {
//           title: "Hello Iam Ravindhar",
//           body:"welcome to gigie",
//         },
//       };
//       fcm.send(message,  async function(err, response) {
//         if (err) {
//           console.log("Something has gone wrong!"+err);
//         } else {
//           console.log("Successfully sent with response: ", response);
//         }
//       });


