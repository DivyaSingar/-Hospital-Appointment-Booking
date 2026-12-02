const express=require('express'),mongoose=require('mongoose'),cors=require('cors');
const app=express();app.use(cors());app.use(express.json());app.use(express.static('public'));
mongoose.connect('mongodb://127.0.0.1:27017/hospital').then(()=>console.log('MongoDB connected')).catch(e=>console.log('Mongo error',e.message));
const h=f=>(req,res)=>f(req,res).catch(e=>res.status(500).json({error:e.message}));

const Appt=mongoose.model('Appt',new mongoose.Schema({patient:String,doctor:String,date:String,slot:String}));
app.post('/api/appointments',h(async(req,res)=>{
  const {patient,doctor,date,slot}=req.body;
  if(!patient||!doctor||!date||!slot) return res.status(400).json({error:'All fields required'});
  const dup=await Appt.findOne({doctor,date,slot});
  if(dup) return res.status(409).json({error:'Slot already booked for this doctor'});
  res.json(await Appt.create({patient,doctor,date,slot}));
}));
app.get('/api/appointments',h(async(req,res)=>{
  const today=new Date().toISOString().slice(0,10);
  res.json(await Appt.find({date:{$gte:today}}).sort({date:1,slot:1}));
}));

app.listen(5000,()=>console.log('Server running: http://localhost:5000'));
