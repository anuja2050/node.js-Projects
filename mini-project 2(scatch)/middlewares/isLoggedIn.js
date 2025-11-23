const jwt=require('jsonwebtoken')
const userModel=require('../models/user-model');

module.exports=async function(req,res,next){

    if(!req.cookies.token)
    {
        req.flash("error","you are not logged in");
        return res.redirect("/");

    }
    //verify the cookie  logged in users
    try{
        let decoded=jwt.verify(req.cookies.token,process.env.JWT_KEY);
        let user=await userModel.findOne({email:decoded.email}).select("-password");//get user information excluding password using "-password"
        req.user=user;//put this user data into the req.use
        next();
    }
    catch(err){
        req.flash("error","something went wrong");
        res.redirect("/");
    }
}