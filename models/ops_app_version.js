var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var opsversionSchema = new Schema({
    ops_app_version: {
        type: String,
    },
    ops_app_version_code: {
        type: String,
    },
    status :{
        type: String,
        default:"Active",
        enum: ["Active","Inactive"]
    },
    createdDate: {
        type : Date, 
        default: Date.now
    },
}); 
 module.exports = mongoose.model('OpsAppVersion', opsversionSchema);