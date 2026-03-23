const SecretToken = require("../models/secretToken");

const otherAuth = async (req, res, next) => {
    const token = req.headers.authorization;
    console.log(token,"token");
    const result = await SecretToken.findOne({secret_token:token});
    console.log(result,"result");
    if(result){
        next();
    }else{
        message = 'Unauthorized Access';
            res.status(401).send({ message: message })
    }
};

module.exports = otherAuth;