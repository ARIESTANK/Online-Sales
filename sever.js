const express = require('express');
const path = require('path'); 
const app = express();
const express_session= require('express-session');
const multer=require('multer');
// Import the user router
const {router,User} = require('./routes/user');
const {router2,User_Photo}= require('./routes/userPhoto');
const { where } = require('sequelize');
const {categoryRouter,Category}=require('./routes/category')
const {productRouter,Product}=require('./routes/products')
const {User_Role,roleRouter}=require('./routes/User_Role');
//for view engine 
app.set('view engine','ejs');
app.set('views',path.join(__dirname,'public'))

//for session create 
app.use(express_session({
  secret: 'secret',
  resave: false,
  saveUninitialized: false
}))

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
      cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
      cb(null, file.originalname); // Append extension
  }
});


const upload = multer({storage:storage})

app.use(express.json()) // for parsing application/json
app.use(express.urlencoded({ extended: true }))

//api 
// pages
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

//login/signUp
app.get('/', (req, res) => {
  res.render('index')
});

app.get('/login', (req, res) => {
  res.render('loginform')
});

app.use(express.static(path.join(__dirname, 'public')));
// admin client pages
app.get('/home',isAuthenticated,(req,res)=>{
  
  res.render('Admin/home');
})

app.get('/product',isAuthenticated,(req,res)=>{
  res.render('Admin/productTable');
})
app.get('/userstable',isAuthenticated,(req,res)=>{
  
  res.render('Admin/users');
})
app.post('/changeData',isAuthenticated,(req,res)=>{
  res.render('Admin/changeUserdata');
})
app.get('/profile',isAuthenticated,(req,res)=>{
  
  res.render('Admin/profile');
})
app.get('/productCreatePage',isAuthenticated,(req,res)=>{
  res.render('Admin/productCreatePage');
})
app.get('/categoryCreatePage',isAuthenticated,(req,res)=>{
  res.render('Admin/categoryCreatePage');
})
app.get('/category',isAuthenticated,(req,res)=>{
  res.render('Admin/category');
})
app.get('/roles',isAuthenticated,(req,res)=>{
  res.render('Admin/roles');
})
app.get('/rolesUpdate',isAuthenticated,(req,res)=>{
  res.render('Admin/rolesUpdate')
})
app.get('/userHome',isAuthenticated,(req,res)=>{
  res.render('Client/Home')
})
app.get('/editProduct',isAuthenticated,(req,res)=>{
  const productId = req.query.productId;

  Product.findOne({
    where:{
      productID:productId,
    }
  }).then(result=>{
    res.render('Admin/productEditPage',{result})
  })
 })

//form actions
//Sign Up Function
function randomID() {
  let data= Math.floor(Math.random() * 90000000) + 10000000;
  return data;
}

app.post("/signup", async (req,res)=>{

  const id = randomID();
  const { name, email, password , confirmpassword } = req.body;
  
  try {
    if(password!==confirmpassword){
      res.send('<p>Password are not match</p>');
   
  }else{
    User.create({
      userID: id,
      userName: name,
      userEmail: email,
      userPassword: password
  });
    User_Role.create({
      userID: id,
      userRole : "Customer"
    })
    res.redirect('/login')
  }
} catch (error) {
    console.error(error);
    res.status(500).send('Error inserting data');
}

})

//Login Function
app.post('/loginfunction',(req,res)=>{
  const {email,password}=req.body;
 User.findOne({
  where:{
    userEmail:email
  }
}).then(result=>{
  if(result){
    const pwd=result.userPassword;
    if(pwd==password){
      req.session.userID=result.userID;
      User_Role.findOne({
        where:{
          userID:req.session.userID,
        }
      }).then(resultt=>{
        if(resultt){
        if(resultt.userRole=='Admin') res.redirect('/home');
        else{ res.redirect('/userHome');}
        }
      })
     
    }else{
      res.send('Password are not match')
    }
  }else{
    res.send('User may not be registered')
  }
  
  })
})
app.post('/userDataChange',(req,res)=>{
  const {name,oldpassword,newpassword}=req.body;
  User.findOne({
    where:{
      userID:req.session.userID
    }
  }).then(result=>{
    if(!result)return res.send('User Unavaiable')
      else{
        if(result.userPassword==oldpassword){
          if(!name){
            User.update({
              userPassword:newpassword
            },{
              where:{
                userID:req.session.userID,
              }
            });
          }else if(name){
            User.update({
              userName : name,
              userPassword:newpassword
            },{
              where:{
                userID:req.session.userID,
              }
            });
          }
        }
        res.redirect('/profile')
    }
  })
})
app.post('/categoryCreate',(req,res)=>{
  const categoryName=req.body;
  if(categoryName){
    
     Category.create({
        categoryName:categoryName.categoryName
     })
     res.redirect('/category');
  }

})
app.post('/productCreate',upload.single('productImage'),(req,res)=>{
  const {productName,cathegory,price}=req.body;
  const productImage=req.file;
  // res.send(productImage.originalname)
  Product.create({
    productID :`P${randomID()}`,
    productName :productName,
    cathegoryID: cathegory,
    Price: price,
    productImage: `uploads/${productImage.originalname}`
  })
  res.redirect('/product');
})

app.post('/productEdit',upload.single('productImage'),(req,res)=>{
  const {productId,productName,cathegory,price}=req.body;
  const productImage=req.file;
  // res.send(productImage.originalname)
  if(productImage){
    Product.update({
        productName:productName,
        productImage:`uploads/${productImage.originalname}`,
        cathegoryID:cathegory,
        Price: price,
    },{
      where:{
        productID:productId
      }
    })
  }else{
    Product.update({
      productName:productName,
      cathegoryID:cathegory,
      Price: price,
  },{
    where:{
      productID:productId
    }
  })
  }
  
  res.redirect('/product');
})
app.get('/deleteProduct',isAuthenticated,(req,res)=>{
  const productId = req.query.productId;
  Product.destroy({
    where: {
      productID:productId
    }
  })
  res.redirect('/product');
})
app.post('/imageSave', upload.single('photo'), (req, res) => {
  const file = req.file;
  if (!file) {
      return res.status(400).send('No file uploaded.');
  }
  User_Photo.findOne({
    where:{
      userID:req.session.userID
    }
  }).then(result=>{
    if (!result){
      User_Photo.create({
        userID: req.session.userID,
        filename : file.originalname,
        filepath : `uploads/${file.originalname}`
      })
    }else{
      User_Photo.update({
        filename : file.originalname,
        filepath : `uploads/${file.originalname}`
      },{
        where:{
          userID:req.session.userID
        }
      });
    }
  })
  
  res.redirect('/profile');
});
const dir = './uploads';
const fs=require('fs');

if (!fs.existsSync(dir)){
    fs.mkdirSync(dir);
}


let userid;
function isAuthenticated(req, res, next) {
  if (req.session.userID) {
     userid=req.session.userID;
     
    return next();
  }
  console.log("session not found")
  res.redirect('/login');
}
app.get('/logout',(req,res)=>{
  req.session.destroy();
  res.redirect('/login')
})
app.post('/UserRoleUpdate',isAuthenticated,(req,res)=>{
  const {userId,role}=req.body;
  User.findOne({
    where:{
      userID:userId,
    }
  }).then(result=>{
    if(!result){
      res.send("User Not Found");
    }else{
      User_Role.findOne({
        where:{
          userID:userId,
        }
      }).then(data=>{
        if(!data){
          User_Role.create({
            userID:userId,
            userRole:role,
          })
          
        }else{
          User_Role.update({
            userRole:role,
          },{
            where:{
              userID:userId
            }
          })
        }
        res.redirect('/roles')
      })
    }
  })
})
// sever running port
const port = 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});



