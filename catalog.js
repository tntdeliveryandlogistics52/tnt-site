/* Database catalogue + admin product manager. Load after shop.js. */
(()=>{
const{P,C}=window.SHOP,url=p=>SB.storage.from("product-images").getPublicUrl(p).data.publicUrl;
const g=i=>$("#pm"+i).value.trim();
async function load(){const{data}=await SB.from("products").select("*").eq("published",true).order("created_at").limit(1000);
 (data||[]).forEach(r=>{const x={id:r.id,t:Date.parse(r.created_at),n:esc(r.name),b:esc(r.brand),c:r.category,e:"🛍️",p:+r.price,o:+r.old_price>+r.price?+r.old_price:0,d:esc(r.description),opt:esc(r.options),f:r.featured,img:r.image_path?url(r.image_path):""};P.push(x);P[x.id]=x});
 if(/^#\/(shop|cart)/.test(location.hash))route()}
let L=[],edit=null;
async function list(){const{data,error}=await SB.from("products").select("*").order("created_at",{ascending:false}).limit(1000);
 if(error){$("#pml").textContent=error.message;return}L=data;show()}
const show=()=>{const q=g("q").toLowerCase();$("#pml").innerHTML=`<p class="muted">${L.length} products</p>`+L.filter(r=>(r.name+r.category).toLowerCase().includes(q)).slice(0,50).map(r=>`<p>${esc(r.name)} · $${r.price} · ${esc(r.category)}${r.published?"":" (hidden)"} <button onclick="pmEdit('${r.id}')">Edit</button> <button style="background:#444" onclick="pmDel('${r.id}')">Delete</button></p>`).join("")};
window.pmShow=show;
window.pmEdit=id=>{const r=L.find(x=>x.id===id);edit=id;for(const[k,c]of[["n","name"],["b","brand"],["c","category"],["p","price"],["o","old_price"],["d","description"],["v","options"]])$("#pm"+k).value=r[c]??"";$("#pmf").checked=r.featured;$("#pmpub").checked=r.published;$("#pmform").scrollIntoView()};
window.pmDel=async id=>{if(!confirm("Delete this product?"))return;const{error}=await SB.from("products").delete().eq("id",id);if(error)alert(error.message);else list()};
window.pmSave=async e=>{e.preventDefault();const o=$("#pms"),file=$("#pmi").files[0];o.textContent="Saving…";
 const row={name:g("n"),brand:g("b")||null,category:g("c"),price:+g("p"),old_price:+g("o")||null,description:g("d")||null,options:g("v")||null,featured:$("#pmf").checked,published:$("#pmpub").checked};
 if(file){const path=crypto.randomUUID()+"."+file.type.split("/")[1],u=await SB.storage.from("product-images").upload(path,file);if(u.error){o.textContent=u.error.message;return}row.image_path=path}
 const{error}=await(edit?SB.from("products").update(row).eq("id",edit):SB.from("products").insert(row));
 if(error){o.textContent=error.message;return}edit=null;e.target.reset();o.textContent="Saved. Reload the site to see it in the shop.";list()};
window.pmBulk=async()=>{const bad=[],rows=[];g("bulk").split("\n").filter(l=>l.trim()).forEach((l,i)=>{const[name,cat,price,old,brand,desc]=l.split("|").map(s=>s.trim()),category=C.find(c=>c.toLowerCase()===(cat||"").toLowerCase());
  if(!name||name.length<2||!category||!(+price>0))bad.push(i+1);else rows.push({name,category,price:+price,old_price:+old||null,brand:brand||null,description:desc||null})});
 if(bad.length||!rows.length){$("#pmbs").textContent="Nothing added. Check line(s): "+bad.join(", ");return}
 const{error}=await SB.from("products").insert(rows);$("#pmbs").textContent=error?error.message:rows.length+" products added.";if(!error){$("#pmbulk").value="";list()}};
function place(){if(!$("#q")||$("#pmbox")||ME?.role!=="admin")return;
 app.insertAdjacentHTML("beforeend",`<div class="card" id="pmbox"><h3>Products</h3><form id="pmform" onsubmit="pmSave(event)"><div class="grid"><input id="pmn" placeholder="Product name" required minlength="2" maxlength="150"><input id="pmb" placeholder="Brand"><select id="pmc">${C.map(c=>`<option>${esc(c)}</option>`).join("")}</select><input id="pmp" type="number" step="0.01" min="0" placeholder="Price ($)" required><input id="pmo" type="number" step="0.01" min="0" placeholder="Old price (for discount)"><input id="pmv" placeholder="Colours, sizes, specifications"><input id="pmi" type="file" accept="image/jpeg,image/png,image/webp"></div><p><textarea id="pmd" rows="3" placeholder="Description"></textarea></p><label><input id="pmf" type="checkbox" style="width:auto"> Featured</label> <label><input id="pmpub" type="checkbox" style="width:auto" checked> Published</label><p><button>Save product</button> <span id="pms"></span></p></form>
 <details><summary>Add many at once</summary><p class="muted">One per line: name | category | price | old price | brand | description</p><textarea id="pmbulk" rows="6"></textarea><button onclick="pmBulk()">Add all</button> <span id="pmbs"></span></details>
 <input id="pmq" placeholder="Search products" oninput="pmShow()"><div id="pml">Loading…</div></div>`);list()}
new MutationObserver(place).observe(app,{childList:true});
place();load();
})();
