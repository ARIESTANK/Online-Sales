const database = require('../database');
const { Sequelize, DataTypes, where } = require('sequelize');
const express = require('express');
const roleRouter = express.Router();
const userid= require('../sever');
const { Module } = require('module');
const { User } = require('./user');

const User_Role=database.define('User_Role',{
   
        userID: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
        userRole:{
            type:DataTypes.STRING,
            allowNull:false,
        }
    
},{
    tableName:'User_Role',
    createdAt:'created_at',
    updatedAt:'updated_at',
})
database.sync();
roleRouter.get('/AllUserRoles',(req,res)=>{
    User_Role.findAll()
    .then(result=>res.json(result));
})
module.exports={User_Role,roleRouter};