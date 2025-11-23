const multer=require("multer");
const crypto=require('crypto');
const path=require('path');
const storage = multer.diskStorage({
  // Where to store files
  destination: function (req, file, cb) {
    cb(null, './public/uploads'); // folder path
  },

  // What to name the file
  filename: function (req, file, cb) {
    crypto.randomBytes(12, function (err, bytes) {
      if (err) return cb(err);
      const uniqueName = bytes.toString('hex') + path.extname(file.originalname);
      cb(null, uniqueName);
    });
  }
});

// Step 2: Create upload middleware
const upload = multer({ storage: storage });

module.exports=upload;
