const express=require('express');
const app=express();
const userModel=require("./models/user");
const postModel=require("./models/post")
const cookieParser = require('cookie-parser');
const bcrypt=require('bcrypt');
const jwt=require("jsonwebtoken");
const upload=require("./config/multerconfig");
const path=require('path');

app.set("view engine" ,"ejs");
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(express.static(path.join(__dirname,"public")))


app.get("/", (req,res) => {
    res.render("index");
    
 })

 app.get("/login",(req, res)=>{
   res.render("login");
 })

 app.post("/register",async (req,res)=>{
   //check user alredy exist or not
   let{username,password,age,name,email}=req.body;

   let user=await userModel.findOne({email});
   if(user) return res.status(500).send("user alredy exists..!");
   //doing password encreption using bcrypt
   bcrypt.genSalt(10,(err,salt)=>{
      bcrypt.hash(password,salt,async (err,hash)=>{
         //creating user logic
        let newuser= await userModel.create({
            username,
            password:hash,
            age,
            email,
            name
         })
        let token= jwt.sign({email:email ,userid:newuser._id},"shhh");
         res.cookie("token",token);
         res.send("registerd")
         
      })
   })

    
 })

  app.post("/login",async (req,res)=>{
   //check user alredy exist or not
   let{password,email}=req.body;

   let user=await userModel.findOne({email});
   if(!user) return res.status(500).send("Something went wrong..");
  //matching the password
  bcrypt.compare(password,user.password,function(err,result){
   if(result)
      {
         let token=jwt.sign({email:email,userid:user._id},"shhh");
         res.cookie("token",token);
         res.status(200).redirect("/profile");
      } 
      else res.redirect("/login");
  })   
 })

 app.get("/logout",(req, res)=>{
   res.cookie("token","");
   res.redirect("/login");
 })

 //profile photo update route
 app.get("/profile/upload",(req,res)=>{
  res.render("profileupload");
 })

 app.post("/upload",isLoggedIn, upload.single("avatar"),async (req,res)=>{
  let user=await userModel.findOne({email:req.user.email});
  user.profilepic=req.file.filename;
  await user.save();
  res.redirect("/profile");
  
 })

 app.get("/profile",isLoggedIn,async (req,res)=>{
   let user=await userModel.findOne({email:req.user.email}).populate("posts"); 
   res.render("profile",{user});
 })

 app.get("/like/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOne({ _id: req.params.id }).populate("user");

  if (post.likes.indexOf(req.user.userid) === -1) {
    post.likes.push(req.user._id);
  } else {
    post.likes.splice(post.likes.indexOf(req.user._id), 1);
  }

  await post.save();
  res.redirect("/profile");
});

app.get("/edit/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOne({ _id: req.params.id }).populate("user");
  // let user = await userModel.findOne({ _id: req.params.id }).populate("user");

 
  res.render("edit",{post});
});

app.post("/update/:id", isLoggedIn, async (req, res) => {
  let post = await postModel.findOneAndUpdate({ _id: req.params.id },{content:req.body.content});

 
  res.redirect("/profile");
});

// Simple delete route
app.get("/delete/:id", async (req, res) => {
  
    await postModel.findByIdAndDelete(req.params.id);
    res.redirect("/profile? msg=Post deleted successfully");
    
  
});

 //middle ware logic for protected routes we can apply this on any route which you want to protected
 function isLoggedIn(req,res,next)
 {
   if(req.cookies.token==="") res.render("login");
   else{
      let data=jwt.verify(req.cookies.token,"shhh");
      req.user=data;
      next();

   }
   
 }

 app.post("/createpost", isLoggedIn,async (req,res)=>{
   //first we find which user is logged in
   let user=await userModel.findOne({email:req.user.email});
   let{content}=req.body;

   let post=await postModel.create({
      user:user._id,
       content
   })
   //let user know he creted post
   user.posts.push(post._id);
   await user.save();
   res.redirect("/profile");
   
 })
 app.listen(3000);