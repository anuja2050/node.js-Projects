const express=require('express');
const router=express.Router();
const userModel=require('../models/user-model');
const jwt=require('jsonwebtoken');
const bcrypt=require("bcrypt");
const cookieparser=require('cookie-parser');
const {generateToken}=require('../utils/generatetoken');
const {registerUser,loginUser,logout}=require('../controllers/authController');  

router.get("/",function(req,res){
    res.send("hey user route is working fine.. ")
});

router.post("/register",registerUser)
router.post("/login",loginUser);
router.get("/logout",logout)

module.exports=router;