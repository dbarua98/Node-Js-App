const mongoose = require("mongoose");

const connectDB = async()=>{
    await mongoose.connect("mongodb+srv://chandler9341:DLpKpQD6OFz5KNVQ@newcluster.a67pfzf.mongodb.net/devTinder");
};

module.exports= connectDB;

