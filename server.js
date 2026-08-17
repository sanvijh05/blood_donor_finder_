const express=require("express");
const path=require("path");
const app=express();
const PORT=3000;

app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));

let donors=[
{id:"1",name:"Rahul Kumar",bloodGroup:"O+",phone:"9876543210",email:"rahul@example.com",location:"Mysore",lastDonationDate:"2026-06-10",notes:"Regular blood donor",availability:true},
{id:"2",name:"Priya Gowda",bloodGroup:"A+",phone:"9876501234",email:"priya@example.com",location:"Bangalore",lastDonationDate:"2026-05-20",notes:"Available during emergencies",availability:true}
];

let requests=[
{id:"1",requiredBloodGroup:"O+",quantity:2,patientName:"Anil Kumar",hospitalName:"City Hospital",location:"Mysore",requiredAt:"2026-08-17T10:00",contactName:"Ravi Kumar",contactPhone:"9988776655",description:"Urgent requirement for surgery",status:"Active"}
];

function createId(){return Date.now().toString();}

function validateDonor(donor){
 return donor.name&&donor.bloodGroup&&donor.phone&&donor.location;
}

function validateRequest(request){
 return request.requiredBloodGroup&&request.quantity&&request.patientName&&request.hospitalName&&request.location&&request.requiredAt&&request.contactName&&request.contactPhone&&Number(request.quantity)>=1;
}

app.get("/api/donors",(req,res)=>{res.json(donors);});

app.get("/api/donors/:id",(req,res)=>{
 const donor=donors.find(donor=>donor.id===req.params.id);
 if(!donor)return res.status(404).json({message:"Donor not found"});
 res.json(donor);
});

app.post("/api/donors",(req,res)=>{
 if(!validateDonor(req.body))return res.status(400).json({message:"Please provide all required donor information."});
 const donor={id:createId(),name:req.body.name,bloodGroup:req.body.bloodGroup,phone:req.body.phone,email:req.body.email||"",location:req.body.location,lastDonationDate:req.body.lastDonationDate||"",notes:req.body.notes||"",availability:Boolean(req.body.availability)};
 donors.push(donor);
 res.status(201).json(donor);
});

app.put("/api/donors/:id",(req,res)=>{
 const index=donors.findIndex(donor=>donor.id===req.params.id);
 if(index===-1)return res.status(404).json({message:"Donor not found"});
 if(!validateDonor(req.body))return res.status(400).json({message:"Invalid donor information."});
 donors[index]={...donors[index],...req.body,id:donors[index].id};
 res.json(donors[index]);
});

app.delete("/api/donors/:id",(req,res)=>{
 const index=donors.findIndex(donor=>donor.id===req.params.id);
 if(index===-1)return res.status(404).json({message:"Donor not found"});
 donors.splice(index,1);
 res.json({message:"Donor deleted successfully"});
});

app.get("/api/requests",(req,res)=>{res.json(requests);});

app.get("/api/requests/:id",(req,res)=>{
 const request=requests.find(request=>request.id===req.params.id);
 if(!request)return res.status(404).json({message:"Emergency request not found"});
 res.json(request);
});

app.post("/api/requests",(req,res)=>{
 if(!validateRequest(req.body))return res.status(400).json({message:"Please provide all required request information."});
 const request={id:createId(),requiredBloodGroup:req.body.requiredBloodGroup,quantity:Number(req.body.quantity),patientName:req.body.patientName,hospitalName:req.body.hospitalName,location:req.body.location,requiredAt:req.body.requiredAt,contactName:req.body.contactName,contactPhone:req.body.contactPhone,description:req.body.description||"",status:"Active"};
 requests.push(request);
 res.status(201).json(request);
});

app.put("/api/requests/:id/status",(req,res)=>{
 const request=requests.find(request=>request.id===req.params.id);
 if(!request)return res.status(404).json({message:"Emergency request not found"});
 const allowedStatuses=["Active","Fulfilled","Cancelled"];
 if(!allowedStatuses.includes(req.body.status))return res.status(400).json({message:"Invalid request status."});
 request.status=req.body.status;
 res.json(request);
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT,()=>{console.log(`Blood Donor Finder running at http://localhost:${PORT}`);
});