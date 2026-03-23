const util = require("util");
const multer = require("multer");
const path = require('path');
let storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null,  "resources/video_image/");
  },
  filename: (req, file, cb) => {
    console.log(file.originalname,"originalname");
    cb(null, file.originalname) 
  },
});
let uploadFile = multer({
  storage: storage,
});
// let uploadFileMiddleware = util.promisify(uploadFile);
// module.exports = uploadFileMiddleware;
module.exports = uploadFile;