/* Recover My Package add-on. Load after the main script in index.html. */
(()=>{
const RS=["Request Received","Under Review","Approved","Processing","Ready for Dispatch","Out for Delivery","Delivered","Rejected"];
const OPTS=["Home delivery","Office delivery","Pickup from a delivery station","Delivery to another authorized person"];
const val=i=>$("#"+i).value.trim();
const inp=(id,label,extra="required")=>`<label>${label}<input id="${id}" ${extra}></label>`;

routes.recover=()=>`${dl}<h2>Recover My Package</h2>
<div class="card"><p class="muted">We never ask for payment through this form.</p><form onsubmit="rrSend(event)">
<h3>Receiver</h3><div class="grid">${inp("rn","Full name",'required minlength="2" maxlength="100"')}${inp("re","Email",'type="email" required maxlength="200"')}${inp("rp","Phone",'type="tel" required minlength="5" maxlength="40"')}${inp("rco","Country",'list="cl" required')}${inp("rci","City",'required minlength="2"')}${inp("ra","Full delivery address",'required minlength="5" maxlength="400"')}</div>
<h3>Package and sender</h3><div class="grid">${inp("rt","Tracking number",'required maxlength="40"')}${inp("rsn","Sender’s full name",'required maxlength="100"')}${inp("rsc","Sender’s email or phone",'required maxlength="150"')}${inp("rd","Preferred delivery date",'type="date"')}</div>
<h3>How should you receive it?</h3><select id="ro" onchange="document.getElementById('rau').style.display=this.value===this.options[3].value?'grid':'none'">${OPTS.map(o=>`<option>${o}</option>`).join("")}</select>
<div id="rau" class="grid" style="display:none;margin-top:10px">${inp("ran","Authorized person’s name",'maxlength="100"')}${inp("rac","Their phone or email",'maxlength="100"')}</div>
<p><textarea id="ri" rows="3" maxlength="800" placeholder="Additional delivery instructions"></textarea></p><button>Submit request</button><p id="rr"></p></form></div>
<div class="card"><h3>Track your request</h3><form onsubmit="rrCheck(event)"><div class="grid"><input id="ck1" placeholder="Reference or tracking number" required><input id="ck2" type="email" placeholder="Receiver’s email" required><button>Check status</button></div></form><div id="rs"></div></div>`;

window.rrSend=async e=>{e.preventDefault();const o=$("#rr"),form=e.target,btn=form.querySelector("button");btn.disabled=true;o.className="";o.textContent="Sending…";
 const note=[val("ri"),"Sender contact: "+val("rsc")].filter(Boolean).join("\n");
 const{data,error}=await SB.rpc("create_receive_request",{p_name:val("rn"),p_email:val("re"),p_phone:val("rp"),p_country:cname(val("rco"))||val("rco"),p_city:val("rci"),p_address:val("ra"),p_tracking:val("rt"),p_date:val("rd")||null,p_instructions:note,p_sender:val("rsn"),p_option:val("ro"),p_auth_name:val("ran"),p_auth_contact:val("rac")});
 btn.disabled=false;
 if(error||!data||data.error){o.className="err";o.textContent=data&&data.error==="limit"?"Daily limit reached. Please contact us.":"Not sent. Please check your details and try again.";return}
 o.innerHTML=`✅ Received. Your recovery reference is <b>${esc(data.reference)}</b>. Save it.`;form.reset();$("#rau").style.display="none"};

window.rrCheck=async e=>{e.preventDefault();const o=$("#rs");
 const{data,error}=await SB.rpc("get_receive_status",{p_key:val("ck1"),p_email:val("ck2")});
 if(error||!data){o.innerHTML='<p class="err">No request found for those details.</p>';return}
 o.innerHTML=`<p><b>${esc(data.reference)}</b> · <b style="color:var(--r)">${esc(data.status)}</b></p><div class="tl">${data.updates.map(u=>`<div><b>${esc(u.status||"")}</b><br>${esc(u.message||"")}<br><span class="muted">${new Date(u.at).toLocaleString()}</span></div>`).join("")}</div>`};

/* staff section */
let RR=[];
async function rrLoad(){const{data,error}=await SB.from("receive_requests").select("*,receive_updates(*)").order("created_at",{ascending:false});
 if(error){$("#rrl").textContent=error.message;return}RR=data;rrShow()}
const match=()=>{const q=val("rrq").toLowerCase();return RR.filter(r=>[r.receiver_name,r.email,r.tracking_number,r.reference].join(" ").toLowerCase().includes(q))};
window.rrShow=()=>{$("#rrl").innerHTML=match().map(r=>`<details class="card"><summary><b>${esc(r.reference)}</b> · ${esc(r.receiver_name)} · ${esc(r.status)}</summary>
<p>Tracking: ${esc(r.tracking_number||"—")}<br>Email: ${esc(r.email)}<br>Sender: ${esc(r.sender_name||"—")}<br>Option: ${esc(r.receiving_option)} ${esc(r.authorized_name||"")} ${esc(r.authorized_contact||"")}<br>Preferred date: ${esc(r.preferred_date||"—")}<br>Instructions: ${esc(r.instructions||"—")}</p>
<div class="grid">${[["n","receiver_name"],["p","phone"],["co","country"],["ci","city"],["a","address"]].map(([k,c])=>`<input id="e${k}${r.id}" value="${esc(r[c])}" aria-label="${c}">`).join("")}
<select id="es${r.id}">${RS.map(s=>`<option${s===r.status?" selected":""}>${s}</option>`).join("")}</select>
<select id="eg${r.id}"><option value="">No agent</option>${(window.AG||[]).map(a=>`<option value="${a.id}"${a.id===r.agent_id?" selected":""}>${esc(a.full_name)}</option>`).join("")}</select>
<input id="em${r.id}" placeholder="Update the customer will see"><input id="ex${r.id}" value="${esc(r.internal_notes)}" placeholder="Internal note"></div><p><button onclick="rrSave('${r.id}')">Save</button></p>
<div class="muted">${r.receive_updates.sort((a,b)=>a.id-b.id).map(u=>`${new Date(u.created_at).toLocaleString()} · ${esc(u.status||"")} · ${esc(u.message||"")}`).join("<br>")}</div></details>`).join("")||'<span class="muted">No requests found.</span>'};

window.rrSave=async id=>{const r=RR.find(x=>x.id===id),g=k=>val("e"+k+id);
 const{error}=await SB.from("receive_requests").update({receiver_name:g("n"),phone:g("p"),country:g("co"),city:g("ci"),address:g("a"),status:g("s"),agent_id:g("g")||null,internal_notes:g("x")||null}).eq("id",id);
 if(error)return alert(error.message);
 if(g("s")!==r.status||g("m")){const u=await SB.from("receive_updates").insert({request_id:id,status:g("s"),message:g("m")||"Status updated to "+g("s"),by_user:ME.id});if(u.error)return alert(u.error.message)}
 rrLoad()};

window.rrCsv=()=>{const cols=["reference","status","receiver_name","email","phone","country","city","address","tracking_number","sender_name","receiving_option","created_at"];
 const cell=v=>{v=String(v??"");if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([[cols.join(",")].concat(match().map(r=>cols.map(c=>cell(r[c])).join(","))).join("\n")],{type:"text/csv"}));a.download="recovery-requests.csv";a.click()};

/* menu link, homepage button, dashboard section */
const link=document.createElement("a");link.href="#/recover";link.textContent="Recover My Package";link.style.color="var(--r)";link.style.fontWeight="800";
document.querySelector("nav .sp").before(link);
function place(){const hero=app.querySelector(".hero");
 if(hero&&!$("#rrh"))hero.querySelector("h2").insertAdjacentHTML("afterend",'<p><a id="rrh" class="btn" href="#/recover" style="display:inline-block;border-radius:8px;text-decoration:none;font-size:20px">📦 RECOVER MY PACKAGE</a></p>');
 if($("#q")&&!$("#rrbox")){app.insertAdjacentHTML("beforeend",'<div class="card" id="rrbox"><h3>Recover My Package requests</h3><input id="rrq" placeholder="Search name, email, tracking or reference" oninput="rrShow()"><p><button onclick="rrCsv()">Export CSV</button></p><div id="rrl">Loading…</div></div>');rrLoad()}}
new MutationObserver(place).observe(app,{childList:true});
if(location.hash.startsWith("#/recover"))route();else place();
})();
