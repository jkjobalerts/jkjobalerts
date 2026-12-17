const configured = window.SUPABASE_URL && !window.SUPABASE_URL.startsWith("YOUR_") &&
  window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.startsWith("YOUR_");
const client = configured ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;
const jobsEl = document.getElementById("jobs");
let allJobs = [];
document.getElementById("year").textContent = new Date().getFullYear();
function escapeHTML(value="") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderJobs() {
  const q = document.getElementById("search").value.toLowerCase().trim();
  const cat = document.getElementById("category").value;
  const filtered = allJobs.filter(j => (!cat || j.category === cat) &&
    [j.title,j.department,j.details,j.category].join(" ").toLowerCase().includes(q));
  document.getElementById("job-count").textContent = `${filtered.length} notification${filtered.length===1?"":"s"}`;
  if (!filtered.length) { jobsEl.innerHTML = '<div class="empty">No notifications found. Please check again soon.</div>'; return; }
  jobsEl.innerHTML = filtered.map(j => `<article class="job-card ${j.featured?"featured":""}">
    <div class="card-top"><span class="tag">${escapeHTML(j.category || "Other")}</span>${j.featured?'<span class="featured-label">FEATURED</span>':""}</div>
    <h3>${escapeHTML(j.title)}</h3><p class="department">${escapeHTML(j.department || "Recruitment notification")}</p>
    <p class="details">${escapeHTML(j.details || "Check the official notification for complete details.")}</p>
    <div class="card-bottom"><span>${j.last_date ? "Last date: "+new Date(j.last_date+"T00:00:00").toLocaleDateString("en-IN") : "Check official notice"}</span>
    ${j.official_link?`<a class="apply-link" href="${escapeHTML(j.official_link)}" target="_blank" rel="noopener noreferrer">Official details ↗</a>`:""}</div>
  </article>`).join("");
}
async function loadJobs() {
  if (!client) { jobsEl.innerHTML='<div class="empty setup-note"><b>Website setup required</b><br>Add your Supabase URL and anon key in <code>config.js</code>, then complete the database setup. Your published notifications will appear here.</div>'; return; }
  const {data,error}=await client.from("jobs").select("*").eq("status","published").order("featured",{ascending:false}).order("created_at",{ascending:false});
  if(error){jobsEl.innerHTML='<div class="empty">Could not load notifications. Please check the Supabase setup.</div>';return;}
  allJobs=data||[]; renderJobs();
}
document.getElementById("search").addEventListener("input",renderJobs);
document.getElementById("category").addEventListener("change",renderJobs);
loadJobs();
