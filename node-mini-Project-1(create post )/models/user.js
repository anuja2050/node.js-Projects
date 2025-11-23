const mongoose=require("mongoose");

mongoose.connect("mongodb://127.0.0.1:27017/userPostDatabase");

const userSchema=mongoose.Schema(
    {
        username:String,
        password:String,
        name:String,
        email:String,
        age:Number,
        
        profilepic:{
            type:String,
            default:"default.png"
        },
        posts:[{type:mongoose.Schema.Types.ObjectId, ref:"post"}]
    }
)

module.exports=mongoose.model('user',userSchema);
