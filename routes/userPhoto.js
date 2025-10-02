const database = require('../database');
const { Sequelize, DataTypes, where } = require('sequelize');
const express = require('express');
const router2 = express.Router();
const userid= require('../sever');

const User_Photo=database.define('User_Photo',{
    userID : {
        type:DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    filename:{
        type:DataTypes.STRING,
        allowNull:true,
    },
    filepath:{
        type:DataTypes.STRING,
        allowNull:false,
    }
},{
  
  tableName:'user_photo',
  createdAt:'created_at',
  updatedAt:'updated_at',
})

database.sync()
  
router2.get('/UserPhoto',(req,res)=>{
  try{
    
    User_Photo.findOne({
        where:{
            userID:req.session.userID
        }
    })
    .then(result=>{
        res.json(result);
    })

  }catch (err){
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'An error occurred while fetching users.' });
  }
})
  
router2.get('/AllPhotos',(req,res)=>{
  try{
    
    User_Photo.findAll()
    .then(result=>{
        res.json(result);
    })

  }catch (err){
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'An error occurred while fetching users.' });
  }
})

module.exports={router2,User_Photo}