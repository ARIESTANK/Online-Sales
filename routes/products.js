const database = require('../database');
const { Sequelize, DataTypes, where } = require('sequelize');
const express = require('express');
const productRouter = express.Router();
const userid= require('../sever');

const Product= database.define('Product',{
    productID :{
        type:DataTypes.STRING,
        allowNull:false
    },
    productName:{
        type:DataTypes.STRING,
        allowNull:false,
    },
    cathegoryID:{
        type:DataTypes.INTEGER,
        allowNull:false,
    },
    Price:{
        type:DataTypes.INTEGER,
        allowNull:false,
    },
    productImage:{
        type:DataTypes.STRING,
        allowNull:true,
    }

},{
    tableName:"products",
    createdAt:"created_at",
    updatedAt:"updated_at"
})
database.sync()
  productRouter.get('/products',(req,res)=>{
    Product.findAll()
    .then(result=> res.json(result))
    
  })

  module.exports={productRouter,Product}
 