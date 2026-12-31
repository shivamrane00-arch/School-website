const $ = (id) => document.getElementById(id);
const KEY = "internationalSchoolAdminData";
const seed = {
  events: [
    {id:"e1",title:"Annual Sports Day",date:"2027-01-20",time:"09:00",location:"School Ground",description:"A day of sports, teamwork and celebration.",status:"Published"},
    {id:"e2",title:"Parent-Teacher Meeting",date:"2027-01-28",time:"10:00",location:"Classrooms",description:"Meet teachers to discuss student progress.",status:"Published"}
  ],
  notices:[{id:"n1",title:"Admissions Open for 2027–28",date:"2026-12-20",body:"Applications are now being accepted for the upcoming academic year.",status:"Published"}],
  gallery:[
    {id:"g1",title:"School Campus",url:"images/gallery/campus.jpg",category:"Campus"},
    {id:"g2",title:"Annual Function",url:"images/events/annual-function.jpg",category:"Events"}
  ],
  admissions:[],
  messages:[],
  settings:{schoolName:"International School",email:"info@internationalschool.edu",phone:"+91 98765 43210",address:"Your school address",tagline:"Learn Today, Lead Tomorrow. Building a brighter future through quality education."}
};
let data = loadData();
let currentView = "dashboard";
let toastTimer;
function loadData(){try{return {...structuredClone(seed),...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(seed)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
function id(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function prettyDate(s){if(!s)return "Date not set";return new Date(s+"T00:00:00").toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function showView(view){currentView=view;document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(view+"View").classList.remove("hidden");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("pageTitle").textContent=view==="dashboard"?"Dashboard":({events:"Events",notices:"Notices",gallery:"Gallery",admissions:"Admissions",messages:"Contact Messages",settings:"Website Settings"}[view]);$("sidebar").classList.remove("open");renderAll()}
function renderAll(){renderDashboard();renderEvents();renderNotices();renderGallery();renderAdmissions();renderMessages();fillSettings()}
function renderDashboard(){
 $("eventCount").textContent=data.events.length;$("noticeCount").textContent=data.notices.filter(x=>x.status==="Published").length;$("galleryCount").textContent=data.gallery.length;$("messageCount").textContent=data.messages.filter(x=>x.status!=="Read").length;
 $("todayDate").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});
 const items=[...data.events].sort((a,b)=>(a.date||"").localeCompare(b.date||"")).slice(0,4);
 $("dashboardEvents").innerHTML=items.length?items.map(e=>`<div class="compact-item"><div class="date-tile"><b>${e.date?new Date(e.date+"T00:00:00").getDate():"—"}</b>${e.date?new Date(e.date+"T00:00:00").toLocaleDateString("en-IN",{month:"short"}):"TBD"}</div><div><b>${escapeHTML(e.title)}</b><small>${escapeHTML(e.location||"School")} · ${escapeHTML(e.status)}</small></div></div>`).join(""):'<div class="empty">No events yet. Add your first event.</div>';
}
function renderEvents(){const q=$("eventSearch").value.toLowerCase(),f=$("eventFilter").value;const arr=data.events.filter(e=>(f==="all"||e.status===f)&&`${e.title} ${e.location}`.toLowerCase().includes(q));$("eventsList").innerHTML=arr.length?arr.map(e=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(e.title)}</h3><p>${prettyDate(e.date)}${e.time?" · "+escapeHTML(e.time):""}${e.location?" · "+escapeHTML(e.location):""}<br>${escapeHTML(e.description||"")}</p></div><div class="record-actions"><span class="status ${e.status==="Draft"?"draft":""}">${e.status}</span><button class="small-btn" data-edit-event="${e.id}">Edit</button><button class="small-btn delete" data-delete-event="${e.id}">Delete</button></div></article>`).join(""):'<div class="empty">No matching events found.</div>'}
function renderNotices(){$("noticesList").innerHTML=data.notices.length?data.notices.map(n=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(n.title)}</h3><p>${prettyDate(n.date)}<br>${escapeHTML(n.body)}</p></div><div class="record-actions"><span class="status ${n.status==="Draft"?"draft":""}">${n.status}</span><button class="small-btn" data-edit-notice="${n.id}">Edit</button><button class="small-btn delete" data-delete-notice="${n.id}">Delete</button></div></article>`).join(""):'<div class="empty">No notices added yet.</div>'}
function renderGallery(){$("galleryList").innerHTML=data.gallery.length?data.gallery.map(g=>`<article class="gallery-card"><img src="${escapeHTML(g.url)}" alt="${escapeHTML(g.title)}" onerror="this.style.opacity='.25';this.alt='Image path not found'"><div><b>${escapeHTML(g.title)}</b><small>${escapeHTML(g.category)}</small><button class="small-btn" data-edit-gallery="${g.id}">Edit</button><button class="small-btn delete" data-delete-gallery="${g.id}">Delete</button></div></article>`).join(""):'<div class="empty">No gallery photos added yet.</div>'}
function renderAdmissions(){const q=$("admissionSearch").value.toLowerCase();const arr=data.admissions.filter(a=>`${a.student} ${a.parent} ${a.phone}`.toLowerCase().includes(q));$("admissionsList").innerHTML=arr.length?arr.map(a=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(a.student)} <span class="status">${escapeHTML(a.status||"New")}</span></h3><p>Parent: ${escapeHTML(a.parent)} · Class: ${escapeHTML(a.grade)} · Phone: ${escapeHTML(a.phone)}<br>${escapeHTML(a.email||"")} · Received: ${prettyDate(a.date)}</p></div><div class="record-actions"><button class="small-btn" data-admission-status="${a.id}">Update status</button><button class="small-btn delete" data-delete-admission="${a.id}">Delete</button></div></article>`).join(""):'<div class="empty">No admission enquiries. New submissions will appear here once your public form is connected.</div>'}
function renderMessages(){$("messagesList").innerHTML=data.messages.length?data.messages.map(m=>`<article class="record-card"><div class="record-main"><h3>${escapeHTML(m.name)} · ${escapeHTML(m.subject||"Contact message")}</h3><p>${escapeHTML(m.email)} · ${escapeHTML(m.phone||"")}<br>${escapeHTML(m.message)}<br>Received: ${prettyDate(m.date)}</p></div><div class="record-actions"><span class="status ${m.status==="Read"?"draft":""}">${m.status||"New"}</span><button class="small-btn" data-read-message="${m.id}">${m.status==="Read"?"Mark new":"Mark read"}</button><button class="small-btn delete" data-delete-message="${m.id}">Delete</button></div></article>`).join(""):'<div class="empty">No contact messages yet. Connect your Contact Us form to a backend to receive messages.</div>'}
function fillSettings(){const f=$("settingsForm");Object.keys(data.settings).forEach(k=>{if(f.elements[k])f.elements[k].value=data.settings[k]||""})}
function openRecord(type,record=null){$("recordForm").reset();$("recordId").value=record?.id||"";["event","notice","gallery"].forEach(t=>$(t+"Fields").classList.toggle("hidden",t!==type));$("modalTitle").textContent=(record?"Edit ":"Add ")+({event:"Event",notice:"Notice",gallery:"Photo"}[type]);$("modalEyebrow").textContent=type.toUpperCase();$("recordForm").dataset.type=type;
 if(type==="event"&&record){$("recordTitle").value=record.title;$("recordDate").value=record.date;$("recordTime").value=record.time||"";$("recordLocation").value=record.location||"";$("recordStatus").value=record.status;$("recordDescription").value=record.description||""}
 if(type==="notice"&&record){$("noticeTitle").value=record.title;$("noticeDate").value=record.date;$("noticeStatus").value=record.status;$("noticeBody").value=record.body}
 if(type==="gallery"&&record){$("photoTitle").value=record.title;$("photoUrl").value=record.url;$("photoCategory").value=record.category}
 $("recordDialog").showModal()}
function closeModal(){$("recordDialog").close()}
$("loginForm").addEventListener("submit",e=>{e.preventDefault();if($("username").value==="admin"&&$("password").value==="admin123"){$("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");showView("dashboard")}else $("loginError").textContent="Incorrect username or password."});
$("logoutBtn").onclick=()=>{$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden");$("password").value=""};
document.querySelectorAll(".nav-link").forEach(b=>b.onclick=()=>showView(b.dataset.view));document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>showView(b.dataset.go));
$("menuBtn").onclick=()=>$("sidebar").classList.toggle("open");
$("addEventBtn").onclick=()=>openRecord("event");$("addNoticeBtn").onclick=()=>openRecord("notice");$("addGalleryBtn").onclick=()=>openRecord("gallery");
$("closeModal").onclick=closeModal;$("cancelModal").onclick=closeModal;
$("recordForm").addEventListener("submit",e=>{e.preventDefault();const type=e.currentTarget.dataset.type,recordId=$("recordId").value;let item;
 if(type==="event"){item={id:recordId||id(),title:$("recordTitle").value.trim(),date:$("recordDate").value,time:$("recordTime").value,location:$("recordLocation").value.trim(),status:$("recordStatus").value,description:$("recordDescription").value.trim()};}
 if(type==="notice"){item={id:recordId||id(),title:$("noticeTitle").value.trim(),date:$("noticeDate").value,status:$("noticeStatus").value,body:$("noticeBody").value.trim()};if(!item.title||!item.date||!item.body)return toast("Please complete all required notice fields.");}
 if(type==="gallery"){item={id:recordId||id(),title:$("photoTitle").value.trim(),url:$("photoUrl").value.trim(),category:$("photoCategory").value};if(!item.title||!item.url)return toast("Please enter a title and image URL.");}
 const key={event:"events",notice:"notices",gallery:"gallery"}[type],index=data[key].findIndex(x=>x.id===item.id);if(index>=0)data[key][index]=item;else data[key].unshift(item);save();closeModal();toast("Saved successfully.")});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 for(const [attr,key,type] of [["data-edit-event","events","event"],["data-edit-notice","notices","notice"],["data-edit-gallery","gallery","gallery"]])if(b.hasAttribute(attr)){openRecord(type,data[key].find(x=>x.id===b.getAttribute(attr)));return}
 for(const [attr,key] of [["data-delete-event","events"],["data-delete-notice","notices"],["data-delete-gallery","gallery"],["data-delete-admission","admissions"],["data-delete-message","messages"]])if(b.hasAttribute(attr)){if(confirm("Delete this item?")){data[key]=data[key].filter(x=>x.id!==b.getAttribute(attr));save();toast("Item deleted.")}return}
 if(b.hasAttribute("data-read-message")){const m=data.messages.find(x=>x.id===b.dataset.readMessage);m.status=m.status==="Read"?"New":"Read";save();return}
 if(b.hasAttribute("data-admission-status")){const a=data.admissions.find(x=>x.id===b.dataset.admissionStatus);const next=prompt("Enter status: New, Contacted, Accepted or Rejected",a.status||"New");if(next){a.status=next;save()}return}
});
$("eventSearch").oninput=renderEvents;$("eventFilter").onchange=renderEvents;$("admissionSearch").oninput=renderAdmissions;
$("settingsForm").addEventListener("submit",e=>{e.preventDefault();const f=e.currentTarget;data.settings={schoolName:f.elements.schoolName.value,email:f.elements.email.value,phone:f.elements.phone.value,address:f.elements.address.value,tagline:f.elements.tagline.value};save();$("settingsSaved").textContent="Settings saved in this browser.";setTimeout(()=>$("settingsSaved").textContent="",2500)});
$("resetBtn").onclick=()=>{if(confirm("Reset all demo content? This cannot be undone.")){data=structuredClone(seed);save();toast("Demo content reset.")}};
renderAll();
