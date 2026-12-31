/* ETA, live map and shipment photos. Load after the main script. */
(()=>{
STATUSES.push(...["Processing at Warehouse","Arrived at Sorting Facility","Arrived at Destination","Delivery Attempt Failed"].filter(s=>!STATUSES.includes(s)));
const brand="TNT DELIVERY AND LOGISTICS SERVICE";document.title=brand;document.querySelector("nav a").textContent=brand;
const STAGES=["Before dispatch","In transit","At warehouse","Proof of delivery"];
const purl=p=>SB.storage.from("shipment-photos").getPublicUrl(p).data.publicUrl;
const CDN="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/";
let lf;const leaf=()=>lf??=new Promise((ok,no)=>{document.head.insertAdjacentHTML("beforeend",`<link rel="stylesheet" href="${CDN}leaflet.css">`);const s=document.createElement("script");s.src=CDN+"leaflet.js";s.onload=ok;s.onerror=()=>{lf=null;no()};document.head.append(s)});
function mkMap(el){const m=L.map(el).setView([20,0],2);L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"© OpenStreetMap contributors"}).addTo(m);return m}
const dot=(m,lat,lng,label,col)=>L.circleMarker([lat,lng],{radius:9,color:col,fillOpacity:.9}).addTo(m).bindTooltip(label);

/* ---- staff ---- */
let map,cur={},marks=[],pick=null,watch=null,sid="";
const val=i=>$("#tk_"+i).value.trim();
const local=d=>{if(!d)return"";const x=new Date(d);return new Date(x-x.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
function draw(){if(!map)return;marks.forEach(x=>x.remove());marks=[];for(const[k,n,c]of[["pickup","Pickup","#35d07f"],["dest","Destination","#e10600"],["driver","Driver","#3b82f6"]])if(cur[k+"_lat"]!=null)marks.push(dot(map,cur[k+"_lat"],cur[k+"_lng"],n,c));
 $("#tk_co").textContent=["pickup","dest"].map(k=>cur[k+"_lat"]!=null?`${k}: ${cur[k+"_lat"].toFixed(5)}, ${cur[k+"_lng"].toFixed(5)}`:`${k}: not set`).join(" · ")}
function setPoint(lat,lng){const k=val("pt");cur[k+"_lat"]=lat;cur[k+"_lng"]=lng;draw()}
window.tkFind=async()=>{const q=val("q");if(!q)return;const o=$("#tk_co");o.textContent="Searching…";
 try{const r=await(await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q="+encodeURIComponent(q))).json();if(!r[0]){o.textContent="Address not found.";return}setPoint(+r[0].lat,+r[0].lon);map.setView([+r[0].lat,+r[0].lon],15)}catch{o.textContent="Search failed. Tap the map instead."}};
window.tkPick=async()=>{sid=val("s");cur={};$("#tk_msg").textContent="";if(watch!=null)tkGps();
 const s=(window.SH||[]).find(x=>x.id===sid);if(!s)return;
 const{data}=await SB.from("shipment_live").select("*").eq("shipment_id",sid).maybeSingle();cur=data||{};
 $("#tk_st").value=s.status;$("#tk_lo").value=s.current_location||"";$("#tk_eta").value=local(cur.eta);$("#tk_note").value=cur.note||"";draw();gallery()};
async function gallery(){const{data}=await SB.from("shipment_photos").select("*").eq("shipment_id",sid).order("created_at");
 $("#tk_gal").innerHTML=(data||[]).map(p=>`<figure style="margin:0"><img src="${purl(p.path)}" alt="" style="width:100%;border-radius:8px"><figcaption class="muted">${esc(p.stage)}: ${esc(p.caption)} <a class="err" onclick="tkDel('${p.id}')">remove</a></figcaption></figure>`).join("")}
window.tkDel=async id=>{if(!confirm("Remove this picture from tracking?"))return;const{error}=await SB.from("shipment_photos").delete().eq("id",id);if(error)alert(error.message);else gallery()};
window.tkSave=async()=>{const o=$("#tk_msg");if(!sid){o.textContent="Choose a shipment first.";return}o.textContent="Saving…";
 try{const eta=val("eta")?new Date(val("eta")).toISOString():null,note=val("note")||null,changed=(eta&&Date.parse(eta))!==(cur.eta&&Date.parse(cur.eta));
  const row={shipment_id:sid,eta,note};for(const k of["pickup_lat","pickup_lng","dest_lat","dest_lng"])row[k]=cur[k]??null;
  let r=await SB.from("shipment_live").upsert(row);if(r.error)throw r.error;
  if(changed){r=await SB.from("shipments").update({est_delivery:val("eta").slice(0,10)||null}).eq("id",sid);if(r.error)throw r.error}
  const s=SH.find(x=>x.id===sid),st=val("st"),msg=[val("rm"),changed&&eta?"Estimated arrival changed to "+new Date(eta).toLocaleString()+(note?". "+note:""):""].filter(Boolean).join(". ");
  if(st!==s.status||msg||val("lo")!==(s.current_location||"")){const h={shipment_id:sid,status:st,location:val("lo")||null,message:msg||null,created_by:ME.id};if(val("at"))h.created_at=new Date(val("at")).toISOString();r=await SB.from("tracking_history").insert(h);if(r.error)throw r.error;s.status=st;s.current_location=val("lo")||s.current_location}
  cur={...cur,...row};
  for(const f of[...$("#tk_cam").files,...$("#tk_files").files]){const path=sid+"/"+crypto.randomUUID()+"."+f.type.split("/")[1];
   let u=await SB.storage.from("shipment-photos").upload(path,f,{contentType:f.type});if(u.error)throw u.error;
   u=await SB.from("shipment_photos").insert({shipment_id:sid,path,stage:val("stage"),caption:val("cap")||null});if(u.error)throw u.error}
  for(const i of["cam","files","rm","cap","at"])$("#tk_"+i).value="";o.textContent="✅ Saved.";gallery();
 }catch(e){o.textContent="Not saved: "+e.message}};
window.tkGps=()=>{const b=$("#tk_gps");if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null;if(b)b.textContent="Start sharing my GPS";return}
 if(!sid){alert("Choose a shipment first.");return}let last=0;const id=sid;
 watch=navigator.geolocation.watchPosition(async p=>{if(Date.now()-last<15000)return;last=Date.now();const row={shipment_id:id,driver_lat:p.coords.latitude,driver_lng:p.coords.longitude,driver_at:new Date().toISOString()};const{error}=await SB.from("shipment_live").upsert(row);Object.assign(cur,row);draw();$("#tk_msg").textContent=error?error.message:"GPS sent "+new Date().toLocaleTimeString()},e=>$("#tk_msg").textContent="GPS: "+e.message,{enableHighAccuracy:true});
 b.textContent="Stop sharing my GPS"};
async function panel(){const inp=(i,p,t="text")=>`<label>${p}<input id="tk_${i}" type="${t}"></label>`;
 app.insertAdjacentHTML("beforeend",`<div class="card" id="tkbox"><h3>Shipment Update: ETA, map and photos</h3><select id="tk_s" onchange="tkPick()"><option value="">Choose a shipment</option>${(window.SH||[]).map(s=>`<option value="${s.id}">${esc(s.tracking_number)}</option>`).join("")}</select>
 <div class="grid"><label>Status<select id="tk_st">${STATUSES.map(s=>`<option>${s}</option>`).join("")}</select></label>${inp("lo","Current location")}${inp("at","Date and time of this update","datetime-local")}${inp("rm","Remarks for customer")}${inp("eta","Estimated arrival","datetime-local")}${inp("note","Delay or special note")}</div>
 <h4>Map</h4><div class="grid"><select id="tk_pt"><option value="pickup">Set pickup point</option><option value="dest">Set destination point</option></select><input id="tk_q" placeholder="Search any address"><button onclick="tkFind()">Search</button></div><p class="muted">Or tap the map to pinpoint.</p><div id="tk_map" style="height:280px;border-radius:10px"></div><p id="tk_co" class="muted"></p><button id="tk_gps" onclick="tkGps()">Start sharing my GPS</button> <span class="muted">Driver: keep this page open.</span>
 <h4>Photos</h4><div class="grid"><select id="tk_stage">${STAGES.map(s=>`<option>${s}</option>`).join("")}</select><input id="tk_cap" placeholder="Caption" maxlength="200"><label>Take a photo<input id="tk_cam" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"></label><label>Choose photos<input id="tk_files" type="file" accept="image/jpeg,image/png,image/webp" multiple></label></div>
 <p><button onclick="tkSave()">Save update</button> <span id="tk_msg"></span></p><div id="tk_gal" class="grid"></div></div>`);
 sid="";cur={};try{await leaf();map=mkMap($("#tk_map"));map.on("click",e=>sid&&setPoint(e.latlng.lat,e.latlng.lng))}catch{$("#tk_map").textContent="Map could not load. Check your connection."}}

/* ---- customer ---- */
let timer;
window.tkView=async code=>{clearInterval(timer);const o=$("#tk_out"),l4=$("#tk_l4").value.trim();o.textContent="Checking…";let m,layers=[],fitted=false;
 const run=async()=>{if(!o.isConnected){clearInterval(timer);return}
  const{data}=await SB.rpc("get_live_tracking",{code,last4:l4});
  if(!data||data.error){clearInterval(timer);o.innerHTML=`<p class="err">${data?.error==="locked"?"Too many attempts. Try again in 30 minutes.":"Those digits do not match."}</p>`;return}
  if(!$("#tk_eta2"))o.innerHTML='<p id="tk_eta2"></p><div id="tk_m" style="height:300px;border-radius:10px"></div><p id="tk_dr" class="muted"></p><div id="tk_ph" class="grid"></div>';
  const v=data.live||{},left=v.eta?Date.parse(v.eta)-Date.now():null;
  $("#tk_eta2").innerHTML=(v.eta?`Estimated arrival: <b>${new Date(v.eta).toLocaleString()}</b><br>${left>0?`${Math.floor(left/864e5)}d ${Math.floor(left/36e5)%24}h ${Math.floor(left/6e4)%60}m remaining`:"Estimated time has passed"}`:"No arrival time set yet.")+(v.note?`<br>${esc(v.note)}`:"");
  $("#tk_dr").textContent=v.driver_at?"Driver location last updated "+new Date(v.driver_at).toLocaleString():"No driver location shared yet.";
  $("#tk_ph").innerHTML=data.photos.map(p=>`<figure style="margin:0"><a href="${purl(p.path)}" target="_blank"><img src="${purl(p.path)}" alt="${esc(p.caption)}" style="width:100%;border-radius:8px"></a><figcaption class="muted">${esc(p.stage)} · ${esc(p.caption)}<br>${new Date(p.created_at).toLocaleString()}</figcaption></figure>`).join("");
  try{await leaf();m??=mkMap($("#tk_m"));layers.forEach(x=>x.remove());layers=[];const pts=[];
   for(const[k,n,c]of[["pickup","Pickup","#35d07f"],["driver","Current location","#3b82f6"],["dest","Destination","#e10600"]])if(v[k+"_lat"]!=null){pts.push([v[k+"_lat"],v[k+"_lng"]]);layers.push(dot(m,v[k+"_lat"],v[k+"_lng"],n,c))}
   if(v.pickup_lat!=null&&v.dest_lat!=null){let line=[[v.pickup_lat,v.pickup_lng],[v.dest_lat,v.dest_lng]],road=false;try{const j=await(await fetch(`https://router.project-osrm.org/route/v1/driving/${v.pickup_lng},${v.pickup_lat};${v.dest_lng},${v.dest_lat}?overview=simplified&geometries=geojson`)).json();if(j.routes){line=j.routes[0].geometry.coordinates.map(c=>[c[1],c[0]]);road=true}}catch{}layers.push(L.polyline(line,{color:"#e10600",dashArray:road?null:"6 8"}).addTo(m))}
   if(!fitted&&pts.length){m.fitBounds(pts,{maxZoom:13,padding:[30,30]});fitted=true}}catch{$("#tk_m").textContent="Map could not load."}};
 await run();if($("#tk_eta2"))timer=setInterval(run,30000)};
function place(){if($("#q")&&!$("#tkbox"))panel();
 const res=$("#res");if(res&&$("#l4")&&!$("#tk_live")){const code=$("#tn").value.trim().replace(/[^A-Za-z0-9-]/g,"");res.insertAdjacentHTML("beforeend",`<div class="card" id="tk_live"><b>Live map, arrival time and photos</b><p class="muted">Sender or receiver: enter the last 4 digits of the registered phone number.</p><div class="grid"><input id="tk_l4" maxlength="4" inputmode="numeric" placeholder="Last 4 digits"><button onclick="tkView('${code}')">Show</button></div><div id="tk_out"></div></div>`)}}
new MutationObserver(place).observe(app,{childList:true,subtree:true});
place();
})();
