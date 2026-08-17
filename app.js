const API="/api";
const bloodGroups=["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const donorForm=document.getElementById("donorForm");
const requestForm=document.getElementById("requestForm");

function populateBloodGroups(){
 const selects=[document.getElementById("bloodGroup"),document.getElementById("filterBlood"),document.getElementById("requiredBloodGroup")];
 bloodGroups.forEach(function(group){
  selects.forEach(function(select){

   if(!select)return;
   const option=document.createElement("option");
   option.value=group;
   option.textContent=group;
   select.appendChild(option);
  });
 });
}

function showMessage(message){
 const box=document.getElementById("message");
 box.textContent=message;
 box.style.display="block";
 setTimeout(function(){box.style.display="none";},3000);
}

async function loadStats(){
 const donors=await(await fetch(API+"/donors")).json();
 const requests=await(await fetch(API+"/requests")).json();
 document.getElementById("donorCount").textContent=donors.length;
 document.getElementById("availableCount").textContent=donors.filter(function(d){return d.availability;}).length;
 document.getElementById("requestCount").textContent=requests.filter(function(r){return r.status==="Active";}).length;
}

async function loadDonors(){
 const donors=await(await fetch(API+"/donors")).json();
 const search=document.getElementById("search").value.toLowerCase();
 const blood=document.getElementById("filterBlood").value;
 const location=document.getElementById("filterLocation").value.toLowerCase();
 const onlyAvailable=document.getElementById("onlyAvailable").checked;
 const filtered=donors.filter(function(d){
  return(d.name.toLowerCase().includes(search)||d.location.toLowerCase().includes(search))&&(!blood||d.bloodGroup===blood)&&(!location||d.location.toLowerCase().includes(location))&&(!onlyAvailable||d.availability);
 });
 renderDonors(filtered);
}

function renderDonors(donors){
 const list=document.getElementById("donorList");
 list.innerHTML="";
 if(!donors.length){list.innerHTML="<p>No donors found.</p>";return;}
 donors.forEach(function(donor){
  const card=document.createElement("div");
  card.className="card";
  const availability=donor.availability?"Available":"Unavailable";
  card.innerHTML="<h3>"+escapeHTML(donor.name)+"</h3>"+"<p><strong>Blood Group:</strong> "+escapeHTML(donor.bloodGroup)+"</p>"+"<p><strong>Phone:</strong> "+escapeHTML(donor.phone)+"</p>"+"<p><strong>Email:</strong> "+escapeHTML(donor.email||"Not provided")+"</p>"+"<p><strong>Location:</strong> "+escapeHTML(donor.location)+"</p>"+"<p><strong>Last Donation:</strong> "+escapeHTML(donor.lastDonationDate||"Not provided")+"</p>"+"<p><strong>Status:</strong> "+availability+"</p>"+"<p>"+escapeHTML(donor.notes||"")+"</p>"+"<div class='card-actions'>"+"<button onclick=\"editDonor('"+donor.id+"')\">Edit</button>"+"<button onclick=\"deleteDonor('"+donor.id+"')\">Delete</button>"+"</div>";
  list.appendChild(card);
 });
}

donorForm.addEventListener("submit",async function(event){
 event.preventDefault();
 const donorId=document.getElementById("donorId").value;
 const donor={
  name:document.getElementById("name").value.trim(),
  bloodGroup:document.getElementById("bloodGroup").value,
  phone:document.getElementById("phone").value.trim(),
  email:document.getElementById("email").value.trim(),
  location:document.getElementById("location").value.trim(),
  lastDonationDate:document.getElementById("lastDonationDate").value,
  notes:document.getElementById("notes").value.trim(),
  availability:document.getElementById("availability").checked
 };
 if(!donor.name||!donor.phone||!donor.location){showMessage("Please fill all required donor fields.");return;}
 let response;
 if(donorId){
  response=await fetch(API+"/donors/"+donorId,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(donor)});
 }else{
  response=await fetch(API+"/donors",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(donor)});
 }
 const data=await response.json();
 if(!response.ok){showMessage(data.message||"Something went wrong.");return;}
 showMessage(donorId?"Donor updated successfully.":"Donor registered successfully.");
 donorForm.reset();
 document.getElementById("availability").checked=true;
 document.getElementById("donorId").value="";
 document.getElementById("cancelEdit").classList.add("hidden");
 await loadDonors();
 await loadStats();
});
async function editDonor(id){
 const response=await fetch(API+"/donors/"+id);
 const donor=await response.json();
 if(!response.ok){showMessage("Donor not found.");return;}
 document.getElementById("donorId").value=donor.id;
 document.getElementById("name").value=donor.name;
 document.getElementById("bloodGroup").value=donor.bloodGroup;
 document.getElementById("phone").value=donor.phone;
 document.getElementById("email").value=donor.email||"";
 document.getElementById("location").value=donor.location;
 document.getElementById("lastDonationDate").value=donor.lastDonationDate||"";
 document.getElementById("notes").value=donor.notes||"";
 document.getElementById("availability").checked=donor.availability;
 document.getElementById("cancelEdit").classList.remove("hidden");
 window.scrollTo({top:0,behavior:"smooth"});
}
async function deleteDonor(id) {
  const confirmation =confirm(
      "Are you sure you want to delete this donor?"
    );
  if (!confirmation) {
    return;
  }
  const response =await fetch(
      API + "/donors/" + id,
      {
        method: "DELETE"
      }
    );
  const data =
    await response.json();
  if (!response.ok) {
    showMessage(
      data.message ||
      "Unable to delete donor."
    );
    return;
  }
  showMessage("Donor deleted successfully.");
  await loadDonors();
  await loadStats();

}
document.getElementById("cancelEdit").addEventListener("click",function() {
      donorForm.reset();

      document.getElementById(
        "availability"
      ).checked = true;

      document.getElementById(
        "donorId"
      ).value = "";

      document.getElementById(
        "cancelEdit"
      ).classList.add("hidden");
    }
  );
requestForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const request = {
      requiredBloodGroup:
        document.getElementById(
          "requiredBloodGroup"
        ).value,
      quantity:
        Number(
          document.getElementById(
            "quantity"
          ).value
        ),
      patientName:
        document.getElementById(
          "patientName"
        ).value.trim(),
      hospitalName:
        document.getElementById(
          "hospitalName"
        ).value.trim(),
      location:
        document.getElementById(
          "requestLocation"
        ).value.trim(),
      requiredAt:
        document.getElementById(
          "requiredAt"
        ).value,
      contactName:
        document.getElementById(
          "contactName"
        ).value.trim(),
      contactPhone:
        document.getElementById(
          "contactPhone"
        ).value.trim(),
      description:
        document.getElementById(
          "description"
        ).value.trim()
    };
    if (
      !request.requiredBloodGroup ||
      !request.quantity ||
      !request.patientName ||
      !request.hospitalName ||
      !request.location ||
      !request.requiredAt ||
      !request.contactName ||
      !request.contactPhone
    ) {
      showMessage(
        "Please fill all required fields."
      );
      return;
    }
    const response =
      await fetch(
        API + "/requests",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json"
          },
          body:
            JSON.stringify(request)
        });
    const data =await response.json();
    if (!response.ok) {
      showMessage(
        data.message ||
        "Unable to create request."
      );
      return;
    }
    showMessage("Emergency request created successfully.");
    requestForm.reset();
    await loadRequests();
    await loadStats();
});
async function loadRequests() {
  const response =
    await fetch(
      API + "/requests"
    );
  const requests = await response.json();
  const status =document.getElementById("statusFilter").value;
  let filtered = requests;
  if (status) {
    filtered =
      requests.filter(
        function(request) {
          return (
            request.status === status
          );
        });
  }
  renderRequests(filtered);
}
function renderRequests(requests) {

  const list =
    document.getElementById(
      "requestList"
    );
  list.innerHTML = "";
  if (requests.length === 0) {
    list.innerHTML =
      "<p>No emergency requests found.</p>";
    return;
  }
  requests.forEach(
    function(request) {
      const card =
        document.createElement("div");
      card.className =
        "card";
      let statusClass = "";
      if (
        request.status ===
        "Fulfilled"
      ) {
        statusClass =
          "fulfilled";
      } else if (
        request.status ===
        "Cancelled"
      ) {
        statusClass =
          "cancelled";

      }
      card.innerHTML = "<h3>" +
        escapeHTML(
          request.requiredBloodGroup
        ) +
        " Blood Required</h3>" +
        "<p><strong>Patient:</strong> " +
        escapeHTML(
          request.patientName
        ) +
        "</p>" +
        "<p><strong>Hospital:</strong> " +
        escapeHTML(
          request.hospitalName
        ) +
        "</p>" +
        "<p><strong>Quantity:</strong> " +
        request.quantity +
        " unit(s)</p>" +
        "<p><strong>Location:</strong> " +
        escapeHTML(
          request.location
        ) +
        "</p>" +
        "<p><strong>Required At:</strong> " +
        formatDate(
          request.requiredAt
        ) +
        "</p>" +
        "<p><strong>Contact:</strong> " +
        escapeHTML(
          request.contactName
        ) +
        " - " +
        escapeHTML(
          request.contactPhone
        ) +
        "</p>" +

        "<p><span class='badge status " +
        statusClass +
        "'>" +
        escapeHTML(
          request.status
        ) +"</span></p>" +"<p>" +
        escapeHTML(
          request.description || "") +
        "</p>" +"<div class='card-actions'>" +
        "<button onclick=\"viewRequest('" +
        request.id +
        "')\">" +
        "View Details" +
        "</button>";
      if (request.status ==="Active")
         {
        card.innerHTML +="<button onclick=\"updateRequestStatus('" +request.id +
          "', 'Fulfilled')\">" +
          "Mark Fulfilled" +
          "</button>" +"<button onclick=\"updateRequestStatus('" +
          request.id + " 'Cancelled')\">" +"Cancel" +"</button>";
      }
      card.innerHTML +="</div>";
      list.appendChild(card);
    });
}
async function viewRequest(id) {
  const response =
    await fetch(API + "/requests/" + id);
  const request =await response.json();
  if (!response.ok) {
    showMessage("Request not found.");
    return;
  }
  alert(
    "Emergency Blood Request\n\n" +
    "Blood Group: " +request.requiredBloodGroup +
    "\nQuantity: " +request.quantity +
    " unit(s)" +
    "\nPatient: " +request.patientName +
    "\nHospital: " +request.hospitalName +
    "\nLocation: " +request.location +
    "\nRequired At: " +
    formatDate(request.requiredAt) 
    +"\nContact: " +request.contactName +
    "\nPhone: " +request.contactPhone +
    "\nStatus: " +request.status +
    "\n\nDescription:\n" +
    (
      request.description ||
      "No description"
    ));
}
async function updateRequestStatus(id,status)
 {
  const response =await fetch(API +"/requests/" +id +"/status",
      {
        method: "PUT",
        headers: {"Content-Type":"application/json"},
        body:JSON.stringify({status: status})
});
  const data =await response.json();

  if (!response.ok) {
    showMessage(data.message || "Unable to update status.");
    return;
  }

  showMessage("Request marked as " +status +".");
  await loadRequests();
  await loadStats();
}
function formatDate(date) {
  if (!date) {
    return "Not provided";
  }
  return new Date(date).toLocaleString();
}
function escapeHTML(value) {
  return String(value || "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
document.getElementById("searchButton").addEventListener("click", loadDonors);
document.getElementById("statusFilter").addEventListener("change", loadRequests);
document.getElementById("filterBlood").addEventListener("change", loadDonors);
document.getElementById("onlyAvailable").addEventListener("change", loadDonors);
document.getElementById("filterLocation").addEventListener("input", loadDonors);
document.getElementById("search").addEventListener("input", loadDonors);

populateBloodGroups();
loadDonors();
loadRequests();
loadStats();