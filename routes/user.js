const database = require('../database');
const { Sequelize, DataTypes, where } = require('sequelize');
const express = require('express');
const router = express.Router();
const userid= require('../sever');
// console.log(userid)

const User = database.define('User', {
  userID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  userEmail: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  userPassword: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
    
  tableName: 'users',
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

database.sync()
//   .then(() => {
//     console.log('Database & tables created!');
//   })
//   .catch((err) => {
//     console.error('Unable to create tables:', err);
//   });

  if(userid){
    
router.get('/authUser',(req,res)=>{
  try{
    User.findOne({
      where:{
        userID:req.session.userID,
      }
    }).then(result=>{
      res.json(result);
    })
  }catch (err){
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'An error occurred while fetching users.' });
  }
})
  }

router.get('/users', (req, res) => {
  try {
    User.findAll().then(result=>{
      res.json(result);
    })
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'An error occurred while fetching users.' });
  }
});

module.exports = {router,User};

