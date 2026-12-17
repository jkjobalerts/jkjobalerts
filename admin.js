const ready = window.SUPABASE_URL && !window.SUPABASE_URL.startsWith("YOUR_") &&
  window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith("YOUR_");
const db = ready ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
function msg(id,text,isError=false){$(id).textContent=text;$(id).className="message "+(isError?"error":"success");}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showDashboard(session){$("login-panel").hidden=!!session;$("dashboard").hidden=!session;if(session)loadAdminJobs();}
async function checkSession(){
 if(!db){msg("login-message","First add your Supabase URL and anon key in config.js, then run the SQL setup.",true);return;}
 const {data}=await db.auth.getSession(); if(data.session) showDashboard(data.session);
}
$("login-form").addEventListener("submit",async e=>{e.preventDefault();if(!db)return;
 const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});
 if(error){msg("login-message",error.message,true);return;} msg("login-message","Signed in.");showDashboard(data.session);
});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();showDashboard(null);});
$("job-form").addEventListener("submit",async e=>{
 e.preventDefault(); if(!db)return;
 const id=$("job-id").value;
 const row={title:$("title").value.trim(),department:$("department").value.trim(),category:$("job-category").value,
 last_date:$("last-date").value||null,official_link:$("official-link").value.trim()||null,details:$("details").value.trim(),
 status:$("status").value,featured:$("featured").value==="true"};
 const result=id?await db.from("jobs").update(row).eq("id",id):await db.from("jobs").insert(row);
 if(result.error){msg("form-message",result.error.message,true);return;}
 msg("form-message",id?"Notification updated.":"Notification saved.");resetForm();loadAdminJobs();
});
function resetForm(){ $("job-form").reset();$("job-id").value="";$("form-title").textContent="Add a notification";$("cancel-edit").hidden=true; }
$("cancel-edit").addEventListener("click",resetForm);
function editJob(j){
 $("job-id").value=j.id;$("title").value=j.title||"";$("department").value=j.department||"";
 $("job-category").value=j.category||"Other";$("last-date").value=j.last_date||"";
 $("official-link").value=j.official_link||"";$("details").value=j.details||"";
 $("status").value=j.status||"draft";$("featured").value=String(!!j.featured);
 $("form-title").textContent="Edit notification";$("cancel-edit").hidden=false;window.scrollTo({top:0,behavior:"smooth"});
}
async function deleteJob(id){
 if(!confirm("Delete this notification permanently?"))return;
 const {error}=await db.from("jobs").delete().eq("id",id);
 if(error){alert(error.message);return;}loadAdminJobs();
}
async function loadAdminJobs(){
 const box=$("admin-jobs");box.textContent="Loading…";
 const {data,error}=await db.from("jobs").select("*").order("created_at",{ascending:false});
 if(error){box.innerHTML='<p class="error">Could not load jobs: '+esc(error.message)+'</p>';return;}
 if(!data.length){box.innerHTML='<p class="muted">No notifications added yet.</p>';return;}
 box.innerHTML=data.map(j=>`<div class="admin-job"><div><b>${esc(j.title)}</b><small>${esc(j.category)} · ${esc(j.status)}${j.featured?" · Featured":""}</small></div><div class="button-row"><button class="small-button" data-edit="${j.id}">Edit</button><button class="small-button danger" data-delete="${j.id}">Delete</button></div></div>`).join("");
 box.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editJob(data.find(j=>j.id===b.dataset.edit))));
 box.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>deleteJob(b.dataset.delete)));
}
$("refresh").addEventListener("click",loadAdminJobs);
checkSession();
