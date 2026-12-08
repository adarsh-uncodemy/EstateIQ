const { Schema, model } = require('mongoose');
module.exports = model('Meta', new Schema({ key: { type: String, unique: true }, value: String }));
