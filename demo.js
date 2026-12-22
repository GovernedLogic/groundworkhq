'use strict';
const el=id=>document.getElementById(id);
const steps=[
 ['Missed call',['Inquiry','Roof repair'],['Office','Springfield'],['Owner','Unassigned'],['Next step','Return the call'],'Assign to Jordan'],
 ['Jordan’s work',['Up next','Call the homeowner'],['Inquiry','Roof repair'],['At first contact','Source unknown'],['Status','Assigned'],'Record a neighbor referral'],
 ['Call history',['At first contact','Source unknown'],['Homeowner said','A neighbor referred me'],['Entered later','Referral'],['Original record','Preserved'],'Arrange a visit'],
 ['Appointment',['Project','Roof repair'],['Owner','Jordan'],['Visit','Scheduled'],['Next step','Confirm the work'],'Mark the job signed'],
 ['Signed job',['Project','Roof repair'],['Status','Signed'],['Owner','Jordan'],['History','First call and appointment'],'Link a repeat call'],
 ['One signed job',['Project','Roof repair'],['Repeat call','Linked to the same job'],['Original source','Unknown'],['Later source','Neighbor referral'],'Try again']
];
let current=0;
function update(index){
 current=index%steps.length;
 const row=steps[current];
 el('appTitle').textContent=row[0];el('advance').textContent=row.at(-1);
 el('rows').replaceChildren(...row.slice(1,-1).map(([k,v])=>{
  const b=document.createElement('div'),label=document.createElement('small');
  label.textContent=k;b.append(label,v);return b;
 }));
}
update(0);
el('advance').onclick=()=>update(current+1);
el('restart').onclick=()=>update(0);
