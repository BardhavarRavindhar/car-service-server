const util = require("util");
const multer = require("multer");
const path = require('path');
const maxSize = 10 * 1024 * 1024;
let storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, __basedir + "/resources/products/origin/");
  },
  filename: (req, file, cb) => {
    // console.log(file.originalname);
    // cb(null, file.originalname);
    cb(null, Date.now() +  path.extname(file.originalname)) 
  },
});
let uploadFile = multer({
  storage: storage,
  // limits: { fileSize: maxSize },
}).any('uploadedImages');
//  .array('uploadedImages', 10) .any('uploadedImages')
let uploadFileMiddleware = util.promisify(uploadFile);
module.exports = uploadFileMiddleware;