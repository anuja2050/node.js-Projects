const jwt=require('jsonwebtoken');
const bcrypt=require("bcrypt");
const cookieparser=require('cookie-parser');
const{generateToken}=require('../utils/generatetoken');
const userModel=require('../models/user-model') 
const productModel=require('../models/product-model');

module.exports.registerUser = async function(req, res) {
    try {
        const { fullname, password, email } = req.body;

        // 1Check if user already exists
        const existing = await userModel.findOne({ email });
        if (existing) {
            req.flash("error", "Email already registered");
            return res.redirect("/");
        }

        // 2 Generate salt and hash password
        bcrypt.genSalt(10, function(err, salt) {
            if (err) return res.send(err.message);

            bcrypt.hash(password, salt, async function(err, hash) {
                if (err) return res.send(err.message);

                // 3 Create new user with hashed password
                const user = await userModel.create({
                    fullname,
                    password: hash,
                    email
                });

                // 4 Generate token and set cookie
                const token = generateToken(user);
                res.cookie("token", token);

                req.flash("success", "Account created successfully!");
                return res.redirect("/"); // redirect to shop page
            });
        });

    } catch (err) {
        res.send(err.message);
    }
}

module.exports.loginUser = async function(req, res) {
    try {
        const { email, password } = req.body;

        // 1 Find user in DB
        const user = await userModel.findOne({ email });
        if (!user) {
            req.flash("error", "Email or password incorrect");
            return res.redirect("/");
        }

        // 2 Compare password with hashed password
        bcrypt.compare(password, user.password, async function(err, result) {
            if (err) {
                console.error(err);
                req.flash("error", "Something went wrong!");
                return res.redirect("/");
            }

            if (result) {
                // 3 Password matched → generate token and set cookie
                const token = generateToken(user);
                res.cookie("token", token);

                req.flash("success", "Login successful!");
                return res.redirect("/shop"); // safer to redirect
            } else {
                req.flash("error", "Email or password incorrect");
                return res.redirect("/");
            }
        });

    } catch (err) {
        res.send(err.message);
    }
}

module.exports.logout=async function(req,res){
    res.cookie("token","");
    res.redirect("/");
}