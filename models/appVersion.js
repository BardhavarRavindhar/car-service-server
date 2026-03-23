var mongoose = require('mongoose');
var Schema = mongoose.Schema;
const AutoIncrement = require('mongoose-sequence')(mongoose);

var versionSchema = new Schema({
    app_version: {
        type: Number,
    },
    ios_app_version: {
        type: Number,
    },
    app_version_code: {
        type: Number,
    },
    ios_app_version_code: {
        type: Number,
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
 module.exports = mongoose.model('AppVersion', versionSchema);
// var AppVersion= module.exports = mongoose.model('AppVersion', versionSchema);
// module.exports.addVersion = function(version, callback){
//      // console.log("logging in nowwwwww"+client);
    
//      AppVersion.create(version, callback);
//};