const database = require('../database');
const { Sequelize, DataTypes, where } = require('sequelize');
const express = require('express');
const categoryRouter = express.Router();
const userid= require('../sever');
const { Module } = require('module');

const Category=database.define('Category',{
    
    categoryName :{
        type:DataTypes.STRING,
        allowNull: false,
    }
},{
    tableName:'categories',
    createdAt:'created_at',
    updatedAt:"updated_at",
})
database.sync()
  categoryRouter.get('/categories',(req,res)=>{
    try{
      Category.findAll().then(result=>{
        res.json(result);
      })
    }catch(err){
      res.send(err)
    }
  })
module.exports={categoryRouter,Category};