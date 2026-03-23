const express = require('express')
const path = require('path')
const https = require('https')
const qs = require('query-string')
const ejs = require('ejs');
var bodyParser = require('body-parser')

const app = express();

app.use(express.static(__dirname + '/views'));
app.engine('html', require('ejs').renderFile);
app.set('view engine', "html");
app.set("views", __dirname+ "/views");
app.use(bodyParser.urlencoded({extended: true}));
app.use(bodyParser.json())

// app.use('/', require('./routes/server'));

const checksum_lib = require('./Paytm/checksum')
const config = require('./Paytm/config')

// Middleware for body parsing
const parseUrl = express.urlencoded({ extended: false });
const parseJson = express.json({ extended: false });

app.get('/', (req, res) => {
//   res.sendFile(path.join(__dirname + '/index.html'))
    res.render('index');
})

app.post('/paynow', [parseUrl, parseJson], (req, res) => {
    const {amount, name, email, phone} = req.body;
    var paymentDetails = {
        amount: amount,
        customerId: name.replace(/\s/g,''),
        customerEmail: email,
        customerPhone: phone 
    }
  if (!amount || !email || !phone) {
    res.status(400).send('Payment failed')
  } else {
    var params = {};
    params['MID'] = config.PaytmConfig.mid;
    params['WEBSITE'] = config.PaytmConfig.website;
    params['CHANNEL_ID'] = 'WEB';
    params['INDUSTRY_TYPE_ID'] = 'Retail';
    params['ORDER_ID'] = 'TEST_' + new Date().getTime();
    params['CUST_ID'] = paymentDetails.customerId;
    params['TXN_AMOUNT'] = paymentDetails.amount;
    params['CALLBACK_URL'] = 'http://localhost:4000/callback';
    params['EMAIL'] = paymentDetails.customerEmail;
    params['MOBILE_NO'] = paymentDetails.customerPhone;


    checksum_lib.genchecksum(params, config.PaytmConfig.key, function (err, checksum) {
      console.log(params);
      var txn_url = "https://securegw-stage.paytm.in/theia/processTransaction"; // for staging
    //   var txn_url = "https://securegw.paytm.in/theia/processTransaction"; // for production
      console.log("*********0000000000000  ");
      console.log(checksum);
      var form_fields = "";
      for (var x in params) {
        form_fields += "<input type='text' name='" + x + "' value='" + params[x] + "' >";
      }
      form_fields += "<input type='text' name='CHECKSUMHASH' value='" + checksum + "' >";
      console.log("ffffffffffffffformfield");
      console.log(form_fields);
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.write('<html><head><title>Merchant Checkout Page</title></head><body><center><h1>Please do not refresh this page...</h1></center><form method="post" action="' + txn_url + '" name="f1">' + form_fields + '</form><script type="text/javascript">document.f1.submit();</script></body></html>');
      res.end();
    });
  }
})

app.post('/callback', (req, res) => {
  var body = '';
  // console.log("8888888888888888888",req);
  req.on('data', function (data) {
    body += data;
  });

  req.on('end', function () {
    var html = "";
    // console.log("=========", body);
    var post_data = qs.parse(body);

    // received params in callback
    console.log('Callback Response: ', post_data, "\n");


    // verify the checksum
    
    var checksumhash = post_data.CHECKSUMHASH;
    console.log("6666666666666666");
    console.log(checksumhash);
    // delete post_data.CHECKSUMHASH;
    var result = checksum_lib.verifychecksum(post_data, config.PaytmConfig.key, checksumhash);
    console.log("Checksum Result => ", result, "\n");


    // Send Server-to-Server request to verify Order Status
    var params = { "MID": config.PaytmConfig.mid, "ORDERID": post_data.ORDERID };

    checksum_lib.genchecksum(params, config.PaytmConfig.key, function (err, checksum) {
      console.log("ccccccccccccccccccccccccc");
      console.log(checksum);
      params.CHECKSUMHASH = checksum;
      post_data = 'JsonData=' + JSON.stringify(params);

      var options = {
        hostname: 'securegw-stage.paytm.in', // for staging
        // hostname: 'securegw.paytm.in', // for production
        port: 443,
        path: '/merchant-status/getTxnStatus',
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Content-Length': post_data.length
        }
      };


      // Set up the request
      var response = "";
      var post_req = https.request(options, function (post_res) {
        post_res.on('data', function (chunk) {
          response += chunk;
        });

        post_res.on('end', function () {
          console.log('S2S Response: ', response, "\n");

          var _result = JSON.parse(response);
          if(_result.STATUS == "TXN_SUCCESS"){
            res.send("payment success");
          }else{
            res.send("payment failed");
          }
        //   res.render('response', {
        //     'data': _result
        //   })
        });
      });

      // post the data
      post_req.write(post_data);
      post_req.end();
    });
  });
})

const port = 4000
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
})
