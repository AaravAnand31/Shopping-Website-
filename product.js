/* ==========  DEBUG + ID  ========== */
const params = new URLSearchParams(location.search);
const id = params.get('id');
console.log('✅ product.js loaded, id =', id, 'type', typeof id);

/* ==========  FETCH DETAIL  ========== */
fetch('https://opensheet.elk.sh/1_afbx4SZ42s_gJNeUQR9u9T8ws2xmW4HggMePZMNOE0/Sheet1')
  .then(r => r.json())
  .then(list => {
    if (!list.length) throw new Error('Sheet empty');
    console.log('Sheet keys:', Object.keys(list[0]));

    const p = list.find(row => String(row.id) === id);
    if (!p) {
      document.body.innerHTML = '<h2>Product not found</h2>';
      return;
    }

    /* ---- safe values ---- */
    const name  = p.name  || 'Shoe';
    const price = p.price || '0';
    const image = p.image || 'img/placeholder.png';
    const sizeRange = p.sizeRange || '6-11';
    const color = p.color || 'N/A';
    const upper = p.upperMaterial || 'N/A';

    /* ---- size buttons ---- */
    const sizes = sizeRange.split('-').map(s => s.trim());
    const sizeButtons = sizes.map(s =>
      `<button type="button" class="size-btn" data-size="${s}" style="background: transparent;
    border: 2px solid grey;
    border-radius:15px;
    height:50px;
    width:300px;
    margin-left:10px;">${s} UK</button>`
    ).join('');

    /* ---- render ---- */
    document.getElementById('product-detail').innerHTML = `
      <div class="detail-card">
        <div class="img">
          <img loading="lazy" src="${image}" onerror="this.src='img/placeholder.png'" alt="${name}">
        </div>
        <div class="info">
          <h1>${name}</h1>
          <p class="price">₹${price}</p>
          <ul class="specs">
            <li>Size: ${sizeRange} UK</li>
            <li>Colour: ${color}</li>
            <li>Upper: ${upper}</li>
          </ul>

          <label>Size</label>
          <div class="size-group">${sizeButtons}</div>

          <label>Qty</label>
          <input id="qty" type="number" min="1" value="1">

          <button class="add-btn" onclick='addToCart({
            id:"${p.id}",
            name:"${name}",
            price:"${price}",
            image:"${image}",
            size:document.querySelector(".size-btn.selected")?.dataset.size || "${sizes[0]}",
            quantity:Number(document.getElementById("qty").value)
          })' style="background: var(--accent);
    color: #000;
    transition: opacity 0.2s;
    border: none;
    border-radius:25px;
    color: black;
    height:50px;
    width:300px;
    margin-left:10px;">Add to Cart</button>

          <!-- ✅ NEW BUY NOW BUTTON -->
          <button class="buy-btn" onclick='buyNow({
            id:"${p.id}",
            name:"${name}",
            price:"${price}",
            image:"${image}",
            size:document.querySelector(".size-btn.selected")?.dataset.size || "${sizes[0]}",
            quantity:Number(document.getElementById("qty").value)
          })' style="background: black;
    color: white;
    transition: opacity 0.2s;
    border: none;
    border-radius:25px;
    height:50px;
    width:300px;
    margin-left:10px;">Buy Now</button>
        </div>
      </div>`;

    /* ---- radio behaviour ---- */
    document.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });
    document.querySelector('.size-btn').classList.add('selected');
  })
  .catch(err => {
    console.error(err);
    document.body.innerHTML = '<h2>Error loading product.</h2>';
  });

/* ====== BUY NOW FUNCTION ====== */
function buyNow(product) {
  // Save single item temporarily for checkout
  localStorage.setItem('buyNowItem', JSON.stringify(product));
  // Go to checkout page (with flag ?mode=buynow)
  window.location.href = `checkout.html?mode=buynow`;
}
