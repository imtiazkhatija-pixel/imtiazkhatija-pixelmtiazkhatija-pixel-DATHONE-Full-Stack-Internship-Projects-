const API_URL = "https://fakestoreapi.com/products";
const CART_KEY = "forma-demo-cart-v1";
const $ = selector => document.querySelector(selector);
let products = [];
let cart = loadCart();
let activeCategory = "all";

function loadCart(){
  try{const value=JSON.parse(localStorage.getItem(CART_KEY));return Array.isArray(value)?value:[];}
  catch{return [];}
}
function saveCart(){localStorage.setItem(CART_KEY,JSON.stringify(cart));}
function money(value){return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);}
function safeText(value){return String(value ?? "");}
async function loadProducts(){
  $("#productGrid").innerHTML='<div class="loading-card">Loading the collection...</div>';
  try{
    const response=await fetch(API_URL);
    if(!response.ok)throw new Error("The product service returned an error.");
    products=await response.json();
    renderProducts();
  }catch(error){
    $("#productGrid").innerHTML='<div class="error-card">Products could not load. Check your internet connection and refresh the page.</div>';
    $("#resultCount").textContent="Catalog unavailable";
  }
}
function filteredProducts(){
  const query=$("#productSearch").value.trim().toLowerCase();
  return products.filter(product=>(activeCategory==="all"||product.category===activeCategory)&&
    (product.title.toLowerCase().includes(query)||product.description.toLowerCase().includes(query)));
}
function renderProducts(){
  const grid=$("#productGrid");grid.innerHTML="";
  const visible=filteredProducts();
  $("#resultCount").textContent=`${visible.length} products`;
  if(!visible.length){grid.innerHTML='<div class="no-results">No products match your search.</div>';return;}
  visible.forEach(product=>{
    const card=document.createElement("article");card.className="product-card";
    const imageWrap=document.createElement("div");imageWrap.className="product-image-wrap";
    const badge=document.createElement("span");badge.className="product-badge";badge.textContent=product.rating?.rate>=4.5?"POPULAR":"CURATED";
    const image=document.createElement("img");image.className="product-image";image.src=product.image;image.alt=product.title;image.loading="lazy";
    image.onerror=()=>{image.alt="Product image unavailable";image.removeAttribute("src");};
    imageWrap.append(badge,image);
    const info=document.createElement("div");info.className="product-info";
    const category=document.createElement("span");category.className="product-category";category.textContent=product.category;
    const title=document.createElement("h3");title.textContent=product.title;
    const rating=document.createElement("div");rating.className="product-rating";rating.textContent=`★ ${product.rating?.rate ?? "N/A"} · ${product.rating?.count ?? 0} reviews`;
    const bottom=document.createElement("div");bottom.className="product-bottom";
    const price=document.createElement("strong");price.className="product-price";price.textContent=money(product.price);
    const add=document.createElement("button");add.className="add-cart";add.textContent="Add to bag +";add.addEventListener("click",()=>addToCart(product.id));
    bottom.append(price,add);info.append(category,title,rating,bottom);card.append(imageWrap,info);grid.append(card);
  });
}
function addToCart(id){
  const existing=cart.find(item=>item.id===id);
  if(existing)existing.quantity+=1;else cart.push({id,quantity:1});
  saveCart();renderCart();openCart();
}
function changeQuantity(id,amount){
  const item=cart.find(entry=>entry.id===id);if(!item)return;
  item.quantity+=amount;if(item.quantity<=0)cart=cart.filter(entry=>entry.id!==id);
  saveCart();renderCart();
}
function removeFromCart(id){cart=cart.filter(item=>item.id!==id);saveCart();renderCart();}
function getCartProducts(){return cart.map(item=>({product:products.find(product=>product.id===item.id),quantity:item.quantity})).filter(item=>item.product);}
function calculateTotals(){
  const subtotal=getCartProducts().reduce((sum,item)=>sum+item.product.price*item.quantity,0);
  const shipping=subtotal===0||subtotal>=75?0:5.99;
  const tax=subtotal*.08;
  return{subtotal,shipping,tax,total:subtotal+shipping+tax};
}
function renderCart(){
  const items=getCartProducts();const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  $("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;
  const container=$("#cartItems");container.innerHTML="";
  if(!items.length){container.innerHTML='<div class="cart-empty">Your bag is empty.<br>Add something you like from the collection.</div>';}
  items.forEach(({product,quantity})=>{
    const line=document.createElement("article");line.className="cart-line";
    const image=document.createElement("img");image.src=product.image;image.alt=product.title;
    const info=document.createElement("div");const title=document.createElement("h4");title.textContent=product.title;
    const price=document.createElement("p");price.textContent=money(product.price);
    const controls=document.createElement("div");controls.className="quantity";
    const minus=document.createElement("button");minus.textContent="−";minus.setAttribute("aria-label","Decrease quantity");minus.addEventListener("click",()=>changeQuantity(product.id,-1));
    const number=document.createElement("span");number.textContent=quantity;
    const plus=document.createElement("button");plus.textContent="+";plus.setAttribute("aria-label","Increase quantity");plus.addEventListener("click",()=>changeQuantity(product.id,1));
    controls.append(minus,number,plus);info.append(title,price,controls);
    const remove=document.createElement("button");remove.className="remove-item";remove.textContent="Remove";remove.addEventListener("click",()=>removeFromCart(product.id));
    line.append(image,info,remove);container.append(line);
  });
  const totals=calculateTotals();
  $("#subtotal").textContent=money(totals.subtotal);$("#shipping").textContent=totals.shipping===0?(totals.subtotal===0?"$0.00":"FREE"):money(totals.shipping);
  $("#tax").textContent=money(totals.tax);$("#total").textContent=money(totals.total);
  $("#checkoutButton").disabled=count===0;
}
function openCart(){$("#cartDrawer").classList.add("open");$("#drawerBackdrop").classList.add("open");$("#cartDrawer").setAttribute("aria-hidden","false");}
function closeCart(){$("#cartDrawer").classList.remove("open");$("#drawerBackdrop").classList.remove("open");$("#cartDrawer").setAttribute("aria-hidden","true");}
$("#cartOpen").addEventListener("click",openCart);$("#cartClose").addEventListener("click",closeCart);$("#drawerBackdrop").addEventListener("click",closeCart);
$("#productSearch").addEventListener("input",renderProducts);
$("#categoryFilters").addEventListener("click",event=>{
  const button=event.target.closest("button[data-category]");if(!button)return;
  activeCategory=button.dataset.category;
  document.querySelectorAll("#categoryFilters button").forEach(item=>item.classList.toggle("active",item===button));
  renderProducts();
});
$("#checkoutButton").addEventListener("click",()=>{
  const totals=calculateTotals();
  $("#orderMessage").textContent=`Your demo order total is ${money(totals.total)}. This is a practice checkout only. No payment or real order has been made.`;
  closeCart();$("#checkoutDialog").showModal();
});
$("#checkoutClose").addEventListener("click",()=>$("#checkoutDialog").close());
$("#finishOrder").addEventListener("click",()=>{
  cart=[];saveCart();renderCart();$("#checkoutDialog").close();
});
renderCart();loadProducts();
