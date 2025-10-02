const {Sequelize,Datatypes}=require('sequelize')
const database=new Sequelize('onlineshop','root','root',{
    host:'localhost',
    dialect:'mysql'
})
database.authenticate().then(()=>console.log('Connected')).catch(err=>console.log(err));
module.exports=database;