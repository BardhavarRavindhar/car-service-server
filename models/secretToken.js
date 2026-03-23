const mongoose = require("mongoose");
const B2C_Client = require("./b2c_client");
const Schema = mongoose.Schema;

const secretTokenSchema = new Schema(
  {
    secret_token: { type: String, unique: true },
    b2c_client_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: B2C_Client
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "SecretToken",
  secretTokenSchema,
  "secretTokens"
);