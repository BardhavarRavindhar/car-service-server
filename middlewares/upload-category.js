const util = require("util");
const multer = require("multer");
const path = require('path');
const maxSize = 2 * 1024 * 1024;
let storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, __basedir + "/resources/category/origin/");
  },
  filename: (req, file, cb) => {
    console.log(file.originalname);
    // cb(null, file.originalname);
    cb(null, Date.now() +  path.extname(file.originalname)) 
  },
});
let uploadFile = multer({
  storage: storage,
  // limits: { fileSize: maxSize },
}).any("uploadedUrl");
let uploadFileMiddleware = util.promisify(uploadFile);
module.exports = uploadFileMiddleware;