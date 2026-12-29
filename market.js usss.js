/* TNT Market: demonstration shop. No orders or payments. Load after the main script. */
(()=>{
const C=['Mobile Phones', 'Computers & Laptops', 'Tablets & iPads', 'Electronics & Gadgets', 'TV & Home Entertainment', 'Jewelry & Luxury Accessories', 'Gold & Silver Fashion Jewelry', 'Watches & Smartwatches', "Men's Fashion", "Women's Fashion", "Children's Clothing", 'Shoes & Sneakers', 'Bags & Backpacks', 'Beauty & Cosmetics', 'Hair Extensions & Hair Products', 'Skincare & Personal Care', 'Home Appliances', 'Furniture & Decoration', 'Kitchen Equipment', 'Bedding & Bathroom', 'Food Storage & Kitchen Gadgets', 'Automotive Accessories & Parts', 'Car Electronics', 'Sports & Fitness', 'Gaming', 'Toys', 'Baby Products', 'Office & Stationery', 'Books & Education', 'Musical Instruments & Audio', 'Outdoor & Camping', 'Travel Accessories', 'Security & Smart Home', 'DIY Tools & Hardware', 'Garden & Outdoor', 'Pet Supplies', 'Health & Lifestyle', 'Motorcycle & Bicycle', 'Sunglasses & Eyewear', 'Gifts & Occasions'];
const G=Object.fromEntries(C.map(c=>[c,c])),M={J:C[5],E:C[0],F:C[9],S:C[11],B:C[12],Y:C[13],H:C[17]};
const P=`Gold Necklace|J|📿|85|100
Silver Necklace|J|📿|32
Classic Ring|J|💍|28|35
Luxury Watch|J|⌚|145|180
Charm Bracelet|J|🔗|22
Pearl Earrings|J|✨|18|24
Diamond-Style Pendant|J|💎|40
Fashion Sunglasses|J|🕶️|15
iPhone (sample)|E|📱|950|1050
Samsung Phone|E|📱|420
Redmi Phone|E|📱|210|240
Tecno Phone|E|📱|165
Infinix Phone|E|📱|180|205
10-inch Tablet|E|💻|260
Wireless Earphones|E|🎧|25|32
Fast Charger|E|🔌|12
Ankara Dress|F|👗|30
Leather Sneakers|S|👟|48|60
Designer-Style Handbag|B|👜|55
Beauty Gift Set|Y|💄|27|33
Table Lamp|H|💡|19
14-inch Laptop|1|💻|520
Wireless Mouse|1|💻|14
8-inch Tablet|2|📲|150
Tablet Cover|2|📲|18
Power Bank|3|🔋|25
Bluetooth Speaker|3|🔋|35
43-inch Smart TV|4|📺|290
Soundbar|4|📺|110
Gold-Tone Chain|6|📿|24
Silver-Tone Bangle|6|📿|19
Fitness Smartwatch|7|⌚|55
Leather Strap Watch|7|⌚|40
Men’s Shirt|8|👔|22
Men’s Chinos|8|👔|28
Kids’ T-Shirt Set|10|🧒|16
Kids’ Jacket|10|🧒|26
Braiding Hair Pack|14|💇|12
Wig Care Kit|14|💇|18
Face Moisturiser|15|🧴|15
Body Lotion|15|🧴|11
Electric Iron|16|🧺|28
Standing Fan|16|🧺|45
Cooking Pot Set|18|🍳|60
Non-Stick Pan|18|🍳|22
Bedsheet Set|19|🛏️|32
Bath Towel Pack|19|🛏️|20
Food Containers|20|🥡|17
Vegetable Chopper|20|🥡|13
Seat Cover Set|21|🚗|48
Car Floor Mats|21|🚗|30
Dash Camera|22|📻|65
Car Phone Holder|22|📻|10
Dumbbell Pair|23|🏋️|42
Yoga Mat|23|🏋️|16
Game Controller|24|🎮|35
Gaming Headset|24|🎮|40
Teddy Bear|25|🧸|14
Building Blocks|25|🧸|23
Feeding Bottle Set|26|🍼|12
Baby Carrier|26|🍼|34
Notebook Pack|27|🖊️|9
Desk Organiser|27|🖊️|15
Children’s Story Book|28|📚|8
Study Dictionary|28|📚|14
Acoustic Guitar|29|🎸|95
Studio Headphones|29|🎸|60
Two-Person Tent|30|⛺|70
Camping Lantern|30|⛺|18
Cabin Suitcase|31|🧳|65
Neck Pillow|31|🧳|12
Security Camera|32|📷|45
Smart Plug|32|📷|13
Tool Kit|33|🔧|38
Cordless Drill|33|🔧|58
Garden Hose|34|🌱|20
Pruning Shears|34|🌱|11
Pet Bed|35|🐾|25
Dog Leash|35|🐾|9
Massage Gun|36|💆|48
Water Bottle|36|💆|10
Bike Helmet|37|🚲|27
Bike Light Set|37|🚲|15
Polarised Sunglasses|38|🕶️|19
Reading Glasses|38|🕶️|9
Gift Hamper|39|🎁|40
Greeting Card Set|39|🎁|7`.split("\n").map((l,i)=>{const[n,c,e,p,o]=l.split("|");return{id:i,t:i,n,c:M[c]||C[c],e,p:+p,o:+o||0,d:`Sample listing: ${n.toLowerCase()} in our ${(M[c]||C[c]).toLowerCase()} collection. Image and price are placeholders.`}});
const N=n=>"$"+n.toLocaleString("en-US"),off=x=>x.o?Math.round((1-x.p/x.o)*100):0;
const get=k=>{try{return JSON.parse(LS.get(k))||{}}catch{return{}}};
let cart=get("tnt_cart"),wish=get("tnt_wish");
const logo='<svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true" style="vertical-align:middle"><rect width="40" height="40" rx="11" fill="#e10600"/><path d="M9 14h22l-3 18H12z" fill="#fff"/><path d="M15 16v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#f5c451" stroke-width="3"/></svg>';

document.head.insertAdjacentHTML("beforeend",`<style>
.sh-hero{padding:28px 18px;border-radius:20px;text-align:center;background:linear-gradient(135deg,#3b0a0a,#111 55%,#3a2c0b);border:1px solid #f5c45155;box-shadow:0 12px 40px #0008}
.sh-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.sh-row{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.sh-row>*{flex:0 0 170px;scroll-snap-align:start}
.sh-c{background:#ffffff0d;backdrop-filter:blur(10px);border:1px solid #ffffff1f;border-radius:16px;padding:10px;transition:.25s;animation:shin .4s both}.sh-c:hover{transform:translateY(-4px);border-color:#f5c451}
.sh-img{height:130px;display:grid;place-items:center;font-size:64px;border-radius:12px;background:radial-gradient(#fff3,#2a2118);overflow:hidden}.sh-img span{transition:.3s}.sh-c:hover .sh-img span,.sh-img:hover span{transform:scale(1.25)}
.sh-c button,.sh-c .btn{display:block;width:100%;margin-top:6px;text-align:center;border-radius:8px;text-decoration:none;font-size:14px;padding:8px}
.sh-gold{color:#f5c451}.sh-off{background:#444!important;opacity:.75}
#sh-toast{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:99;background:#fff;color:#111;padding:12px 18px;border-radius:30px;display:none;width:max-content;max-width:90vw}
#sh-menu{display:none}@media(max-width:700px){#sh-menu{display:block;margin-left:auto}nav:not(.open)>a:not(:first-child){display:none}nav>a{padding:6px 0}nav.open>a{width:100%}}
@keyframes shin{from{opacity:0;transform:translateY(10px)}}@media(prefers-reduced-motion:reduce){.sh-c{animation:none;transition:none}}
</style>`);
document.body.insertAdjacentHTML("beforeend",'<div id="sh-toast" role="status"></div>');
let tt;const toast=m=>{const t=$("#sh-toast");t.textContent=m;t.style.display="block";clearTimeout(tt);tt=setTimeout(()=>t.style.display="none",2500)};
window.shOff=()=>toast("Online checkout is currently unavailable. Thank you for visiting.");

const card=x=>`<div class="sh-c"><div class="sh-img" role="img" aria-label="${x.n}"><span>${x.img?`<img src="${x.img}" alt="" loading="lazy" style="max-width:100%;height:130px;object-fit:contain">`:x.e}</span></div><p><b>${x.n}</b><br><span class="muted">${G[x.c]}</span><br><b class="sh-gold">${N(x.p)}</b>${x.o?` <s class="muted">${N(x.o)}</s> <b class="err">-${off(x)}%</b>`:""}<br><span class="muted">${x.b||""} ${x.d.split(".")[0]}.</span></p><button onclick="shAdd('${x.id}',1)">Add to Cart</button><a class="btn" style="background:#333" href="#/shop/${x.id}">View Product</a><button style="background:#222" onclick="shWish('${x.id}',this)">${wish[x.id]?"♥ Saved":"♡ Wishlist"}</button></div>`;
const row=(t,a)=>`<h3>${t}</h3><div class="sh-row">${a.map(card).join("")}</div>`;
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const save=()=>{LS.set("tnt_cart",JSON.stringify(cart));const b=$("#sh-n");if(b)b.textContent=count()};
window.shAdd=(id,n)=>{cart[id]=(cart[id]||0)+n;if(cart[id]<1)delete cart[id];save();if(location.hash==="#/cart")route();else toast("✅ "+P[id].n+" added to cart")};
window.shDel=id=>{delete cart[id];save();route()};
window.shWish=(id,b)=>{wish[id]=!wish[id];LS.set("tnt_wish",JSON.stringify(wish));b.textContent=wish[id]?"♥ Saved":"♡ Wishlist"};
const order='<button class="sh-off" onclick="shOff()">Order Now</button>';

let shN=24;window.shMore=()=>{shN+=24;shFilter()};
window.shFilter=()=>{const q=$("#sq").value.toLowerCase(),c=$("#sc").value,max=+$("#sm2").value||Infinity,s=$("#ss").value;
 const a=P.filter(x=>(x.n+" "+(x.b||"")+" "+(x.opt||"")+" "+x.c).toLowerCase().includes(q)&&(!c||x.c===c)&&x.p<=max&&(!$("#sw").checked||wish[x.id])).sort((a,b)=>s==="low"?a.p-b.p:s==="high"?b.p-a.p:b.t-a.t);
 $("#sg").innerHTML=a.slice(0,shN).map(card).join("")||"<p>No products yet in this selection.</p>";$("#smore").hidden=a.length<=shN};
window.shCat=c=>{$("#sc").value=c;shFilter();$("#sg").scrollIntoView({behavior:"smooth"})};

routes.shop=()=>{const id=location.hash.split("/")[2],x=id&&P[id];
 if(x)return`<p><a class="sh-gold" href="#/shop">← Continue shopping</a></p><div class="sh-c"><div class="sh-img" style="height:260px;font-size:130px"><span>${x.img?`<img src="${x.img}" alt="${x.n}" style="max-width:100%;max-height:250px">`:x.e}</span></div><h2>${x.n}</h2><h2 class="sh-gold">${N(x.p)}</h2><p>${x.b||""}</p><p>${x.d}</p><p class="muted">${x.opt||""}</p><button onclick="shAdd('${x.id}',1)">Add to Cart</button>${order}</div>${row("Recommended for you",P.filter(y=>y.c===x.c&&y!==x).concat(P.slice(0,4)).slice(0,6))}`;
 setTimeout(()=>$("#sg")&&shFilter());
 return`<div class="sh-hero">${logo}<h1>TNT <span class="sh-gold">Market</span></h1><p>Jewelry, phones, fashion and more. Demonstration store: no real orders or payments.</p></div>
 <div class="sh-row" style="margin-top:12px">${Object.entries(G).map(([k,v])=>`<button style="flex:0 0 auto;border-radius:30px" onclick="shCat(this.textContent)">${v}</button>`).join("")}</div>
 ${row("Featured",(f=>f.length?f.slice(-12):[P[3],P[8],P[0],P[18]])(P.filter(x=>x.f)))}${row("Best sellers",[P[14],P[10],P[2],P[17]])}${row("New arrivals",P.slice(-5).reverse())}${row("Special offers",P.filter(x=>x.o).slice(-12))}
 <h3>All products</h3><div class="grid"><input id="sq" placeholder="Search by name" oninput="shFilter()"><select id="sc" aria-label="Category" onchange="shFilter()"><option value="">All categories</option>${Object.entries(G).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select><input id="sm2" type="number" placeholder="Maximum price ($)" oninput="shFilter()"><select id="ss" aria-label="Sort" onchange="shFilter()"><option value="new">Newest</option><option value="low">Lowest price</option><option value="high">Highest price</option></select></div><p><label><input type="checkbox" id="sw" style="width:auto" onchange="shFilter()"> Wishlist only</label></p><div id="sg" class="sh-grid"></div><p><button id="smore" onclick="shMore()">Show more</button></p>`};

routes.cart=()=>{const items=Object.keys(cart).filter(i=>P[i]),total=items.reduce((a,i)=>a+P[i].p*cart[i],0);
 if(!items.length)return'<div class="card" style="text-align:center"><div style="font-size:90px">🛒</div><h2>Your cart is empty</h2><a class="btn" href="#/shop">Start browsing</a></div>';
 return`<h2>Your Cart</h2>${items.map(i=>`<div class="card">${P[i].e} <b>${P[i].n}</b><br>${N(P[i].p)} × ${cart[i]} = <b class="sh-gold">${N(P[i].p*cart[i])}</b><br><button aria-label="Decrease" onclick="shAdd('${i}',-1)">−</button> <button aria-label="Increase" onclick="shAdd('${i}',1)">+</button> <button style="background:#444" onclick="shDel('${i}')">Remove</button></div>`).join("")}
 <div class="card"><p>Subtotal: ${N(total)}</p><h2>Total: ${N(total)}</h2><p class="muted">Online checkout is currently unavailable. Thank you for visiting.</p>${["Checkout","Proceed to Checkout","Order Now","Pay with Card","Bank Transfer"].map(t=>`<button class="sh-off" aria-disabled="true" onclick="shOff()">${t}</button>`).join(" ")}<p><a class="sh-gold" href="#/shop">Continue browsing</a></p></div>`};

window.SHOP={P,C};
const nav=document.querySelector("nav");
nav.querySelector(".sp").insertAdjacentHTML("beforebegin",'<a href="#/shop" class="sh-gold">Shop</a><a href="#/cart">🛒 <b id="sh-n">0</b></a>');
nav.insertAdjacentHTML("beforeend",'<button id="sh-menu" aria-label="Menu">☰</button>');
$("#sh-menu").onclick=()=>nav.classList.toggle("open");
addEventListener("hashchange",()=>{nav.classList.remove("open");scrollTo(0,0)});
document.querySelector("footer").insertAdjacentHTML("afterbegin",`<p>${logo} <a href="#/shop">Shop</a> · <a href="#/cart">Cart</a> · <a href="#/support">Help</a></p>`);
function place(){if(app.querySelector(".hero")&&!$("#sh-home"))app.insertAdjacentHTML("beforeend",`<div id="sh-home"><div class="sh-hero" style="margin-top:20px">${logo}<h2>Shop <span class="sh-gold">TNT Market</span></h2><a class="btn" href="#/shop" style="text-decoration:none;border-radius:30px">Explore the collection</a></div>${row("Featured products",[P[0],P[3],P[8],P[14],P[18]])}</div>`)}
new MutationObserver(place).observe(app,{childList:true});
save();
if(/^#\/(shop|cart)/.test(location.hash))route();else place();
})();
