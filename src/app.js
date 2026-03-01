// app.get("/admin/getAllUserData",adminAuth,(req,res)=>{

//     throw new Error("error occured")
//     try {
//  res.status(200).send("fetched all user data");
        
//     } catch (error) {
//         res.send(" errror from catch")
//     }
// })

// // wildcard error handling

// app.use("/", (err,req,res,next)=>{
//     if(err){
//         res.send("something went wrong")
//     }
// })


// app.use("/example",(req,res,next)=>{
//     console.log('first handler');
//     next();
// },
// (req,res)=>{
//     console.log("from /example");
//     res.send("from the example route")
// }
// )

// app.get("/user/",(req,res)=>{
//     console.log("Hey to new user")
//     console.log(req.params)
//     console.log(req.query)
//     res.send("Hey To new user")
// })

// app.post("/user",(req,res)=>{
//     res.send("New user created successfully")
// })

// app.delete("/user",(req,res)=>{
//     res.send("new user deleted successfully")
// })


// we will not use the use api because wit will handle for all http req that is get/post/put
// app.use("/test",(req,res)=>{
//     res.send("hello dev tinder test")
// })

// app.use("/",(req,res)=>{
//     res.send("hello dev tinder")
// })
// const {adminAuth} = require("./middlewares/adminAuth")


const express = require("express");
const connectDB = require("./config/database");
const bcrypt = require("bcrypt");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken")

const app = express();
const User = require("./models/user");
const { validateSignupData } = require("./utils/validation");
app.use(express.json());
app.use(cookieParser());

app.post("/signup", async(req,res)=>{
    // Creating a new instance of the User model
    try {
        validateSignupData(req);
        const {firstName,lastName,emailId,password} = req.body;
        const passwordHash = await bcrypt.hash(password,10);
        console.log(passwordHash);
        const user = new User({
            firstName,
            lastName,
            emailId,
            password:passwordHash,
        });

        await user.save();
        res.send("User Added Successfully");
    } catch (error) {
        res.status(400).send("Error saving the user:" + error.message);
    }
})

app.get("/feed",async(req,res)=>{
    try {
        const users = await User.find({})
        if(users.length == 0){
                res.send("No Users FOund")
        }else{

            res.status(200).send(users);
        }
    } catch (error) {
        res.status(400).send("Something went wrong")
    }
})

app.get("/user",async(req,res)=>{
    const userEmail = req.body.emailId;
    try {
        const users = await User.findOne({emailId:userEmail});
        if(users.length === 0){
            res.status(400).send("User not found")
        }else{
            res.send(users)
        }
    } catch (error) {
        res.status(400).send("Something went wrong")
    }
})

app.delete("/user",async(req,res)=>{
    userId = req.body.userId;
    try {
        const users = await User.findByIdAndDelete(userId);
        res.send("User deleted Successfully")
    } catch (error) {
        res.status(400).send("Something went wrong")
    }
})

app.patch("/user/:userId", async (req, res) => {
    const userId = req.params?.userId;
    const data = req.body;

    try {
        const ALLOWED_UPDATES = ["photoUrl", "about", "gender", "age", "skills"];
        const isUpdateAllowed = Object.keys(data).every((k) =>
        ALLOWED_UPDATES.includes(k)
        );
         if (!isUpdateAllowed) {
         throw new Error("Update not allowed");
        }
         if (data?.skills.length > 10) {
        throw new Error("Skills cannot be more than 10");
        }
        const user = await User.findByIdAndUpdate({ _id: userId }, data, { returnDocument: "after" ,runValidators:true});
        console.log(user)
        res.send("User updated successfully")

    } catch (err) {
        res.status(400).send("Something went wrong"+ err.message)
    }
})

app.post("/login",async(req,res)=>{
    try {
        const{emailId,password} = req.body;
        const user = await User.findOne({emailId:emailId});
        if(!user){
            throw new Error("Invalid creadential");
        }
        const isPasswordValid = await bcrypt.compare(password,user.password);
        if(isPasswordValid){
            // create jwt token
            const token = await jwt.sign({_id:user._id},"DEV@Tinder$790");
            // add the token to the cookie and send response back to user
            res.cookie("token",token)
          res.status(200).send("Login Successful")
        }
        else{
            throw new Error("Invalid Credential");
        }
        
    } catch (error) {
        res.status(400).send("ERROR" + error.message)
    }
})

app.get("/profile",async(req,res)=>{
    try {
        const cookies = req.cookies;
        const {token} = cookies;
        if(!token){
            throw new Error("Invalid Token");
        }
        const decodedMessage = await jwt.verify(token,"DEV@Tinder$790");
        const {_id} = decodedMessage;
        const user = await User.findById(_id);
        if(!user){
            throw new Error("user doesnot exist");
        }
        res.send(user);

        
    } catch (error) {
        res.status(400).send("ERROR" + error.message)
    }
})




connectDB().then(()=>{
    console.log("Database connection established..");
    app.listen(7777,()=>{
    console.log("server is running on 7777")
})
}).catch((err)=>{
    console.log("Database cannot be connected");
    
})
