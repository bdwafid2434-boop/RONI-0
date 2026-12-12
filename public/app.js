let slips=JSON.parse(localStorage.getItem('wafid_slips')||'[]');
let editId=null;

function saveData(){
 localStorage.setItem('wafid_slips',JSON.stringify(slips));
 updateDashboard();
}

function showPage(id,el){
 document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
 document.getElementById(id).classList.remove('hidden');
 document.getElementById('pageTitle').textContent=
 id==='create'?'Create Slip':id==='slips'?'Slips History':
 id.charAt(0).toUpperCase()+id.slice(1);
 if(el){
 document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active'));
 el.classList.add('active');
 }
 if(id==='slips')render();
}

function createSlip(type){
 editId=null;
 document.getElementById('slipForm').reset();
 document.getElementById('type').value=type;
 document.getElementById('formTitle').textContent='Create '+type+' Slip';
 document.getElementById('saveBtn').textContent='Save Slip';
 showPage('create');
}

document.getElementById('slipForm').addEventListener('submit',function(e){
 e.preventDefault();
 let data={
 id:editId||Date.now(),
 user:val('user'),type:val('type'),package:val('package'),
 city:val('city'),country:val('country'),
 first:val('first'),last:val('last'),dob:val('dob'),
 passport:val('passport'),center:val('center'),
 status:val('status'),allocated:val('allocated'),
 link:val('sliplink'),remarks:val('remarks'),
 date:editId?(slips.find(s=>s.id===editId)?.date||new Date().toLocaleString()):new Date().toLocaleString()
 };
 if(!editId && slips.some(s=>s.passport.toLowerCase()===data.passport.toLowerCase())){
 if(!confirm('This passport number already exists. Save duplicate entry?'))return;
 }
 if(editId){
 slips=slips.map(s=>s.id===editId?data:s);
 }else{slips.unshift(data);}
 saveData();
 alert(editId?'Slip Updated Successfully':'Slip Created Successfully');
 editId=null;
 showPage('slips');
});

function val(id){return document.getElementById(id).value.trim();}

function render(){
 let q=(document.getElementById('search')?.value||'').toLowerCase();
 let city=val('cityFilter'),country=val('countryFilter');
 let status=val('statusFilter'),type=val('typeFilter');
 let start=val('startDate'),end=val('endDate');

 let filtered=slips.filter(s=>{
 let text=[s.user,s.first,s.last,s.passport,s.center].join(' ').toLowerCase();
 let date=new Date(s.date);
 let dateOK=(!start||date>=new Date(start))&&
 (!end||date<new Date(new Date(end).getTime()+86400000));
 return text.includes(q)&&(!city||s.city===city)&&
 (!country||s.country===country)&&(!status||s.status===status)&&
 (!type||s.type===type)&&dateOK;
 });
 document.getElementById('slipRows').innerHTML=filtered.map((s,i)=>`
 <tr>
 <td>${i+1}</td><td>${esc(s.user)}</td><td>${esc(s.type)}</td>
 <td>${esc(s.package)}</td><td>${esc(s.date)}</td>
 <td>${esc(s.city)}</td><td>${esc(s.country)}</td>
 <td>${esc(s.first)}</td><td>${esc(s.last)}</td>
 <td>${esc(s.dob)}</td><td>${esc(s.passport)}</td>
 <td>${esc(s.center)}</td>
 <td><span class="status ${s.status.replace(' ','-')}">${esc(s.status)}</span></td>
 <td>${esc(s.allocated)}</td><td>${esc(s.remarks)}</td>
 <td>${s.link?`<a href="${esc(s.link)}" target="_blank" rel="noopener">Open</a>`:'-'}</td>
 <td>
 <button class="gray" onclick="copySlip(${s.id})">Copy</button>
 <button onclick="editSlip(${s.id})">Edit</button>
 <button class="danger" onclick="deleteSlip(${s.id})">Delete</button>
 </td></tr>`).join('');
 if(!filtered.length)document.getElementById('slipRows').innerHTML=
 '<tr><td colspan="17" style="text-align:center;padding:30px">No slips found</td></tr>';
}

function esc(v){
 return String(v??'').replace(/[&<>"']/g,c=>({
 '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
 }[c]));
}

function editSlip(id){
 let s=slips.find(x=>x.id===id);if(!s)return;
 editId=id;
 let fields={user:'user',type:'type',package:'package',city:'city',
 country:'country',first:'first',last:'last',dob:'dob',
 passport:'passport',center:'center',status:'status',
 allocated:'allocated',sliplink:'link',remarks:'remarks'};
 Object.entries(fields).forEach(([key,prop])=>{
 document.getElementById(key).value=s[prop]||'';
 });
 document.getElementById('formTitle').textContent='Edit Slip';
 document.getElementById('saveBtn').textContent='Update Slip';
 showPage('create');
}

function deleteSlip(id){
 if(confirm('Are you sure you want to delete this slip?')){
 slips=slips.filter(s=>s.id!==id);saveData();render();
 }
}

function copySlip(id){
 let s=slips.find(x=>x.id===id);if(!s)return;
 let text=`User: ${s.user}\nType: ${s.type}\nName: ${s.first} ${s.last}\nDOB: ${s.dob}\nPassport: ${s.passport}\nCity: ${s.city}\nCountry: ${s.country}\nCenter: ${s.center}\nStatus: ${s.status}\nAllocated: ${s.allocated}\nRemarks: ${s.remarks}\nLink: ${s.link}`;
 navigator.clipboard.writeText(text).then(()=>alert('Copied!'))
 .catch(()=>prompt('Copy details:',text));
}

function clearFilters(){
 ['search','startDate','endDate','cityFilter','countryFilter','statusFilter','typeFilter']
 .forEach(id=>document.getElementById(id).value='');
 render();
}

function exportCSV(){
 let rows=[['#','User','Type','Package','Date','City','Country','First Name','Last Name','DOB','Passport','Center','Status','Allocated','Remarks','Link'],
 ...slips.map((s,i)=>[i+1,s.user,s.type,s.package,s.date,s.city,s.country,s.first,s.last,s.dob,s.passport,s.center,s.status,s.allocated,s.remarks,s.link])];
 let csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');
 let blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8;'});
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='wafid-slips.csv';a.click();URL.revokeObjectURL(a.href);
}

function updateDashboard(){
 document.getElementById('total').textContent=slips.length;
 document.getElementById('processing').textContent=slips.filter(s=>s.status==='Processing').length;
 document.getElementById('complete').textContent=slips.filter(s=>s.status==='Complete').length;
 document.getElementById('nobalance').textContent=slips.filter(s=>s.status==='No Balance').length;
 document.getElementById('recent').innerHTML=slips.slice(0,5).map(s=>
 `<p>${esc(s.first)} ${esc(s.last)} — ${esc(s.passport)} — ${esc(s.status)}</p>`
 ).join('')||'No records yet';
}
updateDashboard();
render();
