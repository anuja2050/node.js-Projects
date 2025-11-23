const express=require("express");
const router=express.Router();
const isLoggedIn=require("../middlewares/isLoggedIn");
const productModel=require("../models/product-model");
const userModel = require("../models/user-model");

router.get("/",function(req,res){
    let error = req.flash("error");   
    let success=req.flash("success");      
    res.render("index", { error,success,isLoggedIn:false});
});

router.get("/shop", isLoggedIn,async function(req,res){
    let products=await productModel.find(); 
    let error=req.flash('error');
    let success=req.flash("success");   
    res.render("shop", { products,success,error});  
})

router.get("/addtocart/:productid", isLoggedIn, async function(req, res) {
    const user = await userModel.findOne({ email: req.user.email });

    // Push product ObjectId to cart
    user.cart.push(req.params.productid); 
    await user.save();

    req.flash("success", "Added To Cart");
    res.redirect("/shop");
});


router.get("/cart", isLoggedIn,async function(req,res){
    let user=await userModel.findOne({email:req.user.email})
    .populate("cart");

    const bill=Number(user.cart[0].price)+20-Number(user.cart[0].discount);
    res.render("cart", {user,bill});  
})

router.get("/ownerpanel",function(req,res){
    let error=req.flash("error");
    let success=req.flash("success");
    res.render("owner-login",{error,success});
})

router.get("/logout",isLoggedIn,function(req,res){
    res.render("/");

})
module.exports=router;