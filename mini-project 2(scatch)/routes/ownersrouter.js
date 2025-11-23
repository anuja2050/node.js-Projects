//const { log } = require('debug/src/browser');
const express=require('express');
const router=express.Router();
const ownerModel=require('../models/owner-model')

router.get("/",function(req,res){
    res.send("hey owner route is working fine.. ")
});

if(process.env.NODE_ENV === "development"){
router.post("/create",async function(req,res){
let owner=await ownerModel.find();
if(owner.length > 0) return res.status(503).send("you dont have permission to create owners ");

let {fullname, email,password}=req.body;
let newowner=await ownerModel.create(
    {
        fullname,
        email,
        password,
        
    })
    res.status(201).send(newowner);
})
}

router.post("/ownerlogin",async function(req,res){
    
    try {
        const { email, password } = req.body;

        // 1 Find user in DB
        const owner = await ownerModel.findOne({ email });
        if (!owner) {
            req.flash("error", "Email or password incorrect");
            return res.redirect("/");
        }

        // 2 Compare password with hashed password
        bcrypt.compare(password, owner.password, async function(err, result) {
            if (err) {
                console.error(err);
                req.flash("error", "Something went wrong!");
                return res.redirect("/");
            }

            if (result) {
                // 3 Password matched → generate token and set cookie
                const token = generateToken(owner);
                res.cookie("token", token);

                req.flash("success", "Login successful!");
                return res.redirect("/ownerpanel"); // safer to redirect
            } else {
                req.flash("error", "Email or password incorrect");
                return res.redirect("/");
            }
        });

    } catch (err) {
        res.send(err.message);
    }
    
})

router.get("/admin",function(req,res){
  let success= req.flash("success") ;
    res.render("createproducts",{success});
})
module.exports=router;