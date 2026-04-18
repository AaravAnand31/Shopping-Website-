/* =================  GLOBAL CART  ================= */
let cart = JSON.parse(localStorage.getItem('cart')) || [];

/* =================  BADGE UPDATE  ================= */
function updateCartCount() {
  const count = cart.reduce((sum, p) => sum + p.quantity, 0);
  const badge = document.getElementById('cart-count');
  if (badge) badge.textContent = count;
}

/* =================  ADD TO CART  ================= */
window.addToCart = function (product) {
  const existing = cart.find(p => p.name === product.name);
  if (existing) {
    existing.quantity += 1;
  } else {
    product.quantity = 1;
    cart.push(product);
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
  alert(`${product.name} added to cart!`);
};

/* =================  SINGLE DOM READY  ================= */
document.addEventListener('DOMContentLoaded', () => {
  /* ---------- products ---------- */
  fetch('https://opensheet.elk.sh/1_afbx4SZ42s_gJNeUQR9u9T8ws2xmW4HggMePZMNOE0/Sheet1')
    .then(res => res.json())
    .then(products => {
      const container = document.getElementById('products');
      if (!container) return;

      container.innerHTML = products.map((p, idx) => `
        <div class="product" 
             data-category="${p.category}" 
             data-gender="${p.gender || ''}" 
             data-price="${p.price || 0}" 
             data-rating="${p.rating || 0}"
             data-discount="${p.discount || 0}">
          <a href="product.html?id=${p.id}" style="text-decoration:none;color:inherit;">
            <img src="${p.image}" alt="${p.name}">
            ${p.discount > 0 ? '<span class="sale-badge">Sale!</span>' : ''}
            <h3>${p.name}</h3>
            <p><strong>₹${p.price}</strong> ${p.discount > 0 ? `<span class="discount">${p.discount}% off</span>` : ''}</p>
            <p>${p.gender || ''} | ⭐ ${p.rating || ''}</p>
          </a>
          <button onclick='addToCart(${JSON.stringify(p)})'>Add to Cart</button>
          <button class="wishlist-btn" onclick='toggleWishlist(${JSON.stringify(p)})'>
            <i class="fa-solid fa-heart"></i>
          </button>
        </div>
      `).join('');

      updateWishlistButtons(); // colour hearts
      updateCartCount();     // first badge draw
    })
    .catch(err => console.error('Products load failed', err));

  /* ---------- search ---------- */
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const term = e.target.value.toLowerCase();
      document.querySelectorAll('.product').forEach(card => {
        const name = card.querySelector('h3').textContent.toLowerCase();
        card.style.display = name.includes(term) ? 'block' : 'none';
      });
    });
  }

  /* ----------  UNIVERSAL FILTER (collapsible + wish-list + discount checkboxes)  ---------- */
  const genderBox   = document.querySelectorAll('input[name="gender"]');
  const priceBox    = document.querySelectorAll('input[name="price"]');
  const ratingBox   = document.querySelectorAll('input[name="rating"]');
  const categoryBox = document.querySelectorAll('input[name="category"]');
  const discountBox = document.querySelectorAll('input[name="discount"]');

  const checked = (group) => [...group].filter(ch => ch.checked).map(ch => ch.value);

  /* =====  TWO-THUMB PRICE SLIDER  ===== */
  const range   = document.getElementById('priceRange');
  const minLbl  = document.getElementById('priceMinLbl');
  const maxLbl  = document.getElementById('priceMaxLbl');
  const minThumb= document.getElementById('minThumb');
  const maxThumb= document.getElementById('maxThumb');
  const track   = document.querySelector('.range-track');

  let minVal = 0, maxVal = 20000; // start full range

  function updateSlider() {
    const pctMin = (minVal - range.min) / (range.max - range.min);
    const pctMax = (maxVal - range.min) / (range.max - range.min);
    minThumb.style.left = pctMin * 100 + '%';
    maxThumb.style.left = pctMax * 100 + '%';
    track.style.left  = pctMin * 100 + '%';
    track.style.width = (pctMax - pctMin) * 100 + '%';
    minLbl.textContent = '₹' + minVal;
    maxLbl.textContent = '₹' + maxVal;
    applyFilter();
  }

  function makeDraggable(thumb, isMin) {
    thumb.onmousedown = e => {
      e.preventDefault();
      document.onmousemove = ev => {
        const rect = range.getBoundingClientRect();
        let pct = (ev.clientX - rect.left) / rect.width;
        pct = Math.max(0, Math.min(1, pct));
        const val = Math.round(pct * (range.max - range.min) / range.step) * range.step;
        if (isMin) { if (val <= maxVal) minVal = val; }
        else { if (val >= minVal) maxVal = val; }
        updateSlider();
      };
      document.onmouseup = () => { document.onmousemove = null; document.onmouseup = null; };
    };
  }

  makeDraggable(minThumb, true);
  makeDraggable(maxThumb, false);
  updateSlider(); // initial draw

  /* ---- filter function (merged and fixed) ---- */
  function applyFilter() {
    const selGender   = checked(genderBox);
    const selPrice    = checked(priceBox);
    const selRating   = checked(ratingBox);
    const selCat      = checked(categoryBox);
    const selDiscount = checked(discountBox);

    document.querySelectorAll('.product').forEach(card => {
      const cat      = card.dataset.category;
      const gender   = card.dataset.gender;
      const price    = Number(card.dataset.price);
      const rating   = Number(card.dataset.rating);
      const discount = Number(card.dataset.discount);

      const genderOk   = selGender.length === 0 || selGender.includes(gender);
      const priceOk    = (price >= minVal && price <= maxVal);
      const ratingOk   = selRating.length === 0 || selRating.some(range => {
        if (range === '4-5')  return rating >= 4;
        if (range === '3-4')  return rating >= 3 && rating < 4;
        if (range === '0-3')  return rating < 3;
        return true;
      });
      const catOk      = selCat.length === 0 || selCat.includes('all') || selCat.includes(cat);
      const discountOk = selDiscount.length === 0 || selDiscount.some(d => {
        if (d === '10') return discount >= 10;
        if (d === '20') return discount >= 20;
        if (d === '30') return discount >= 30;
        return true;
      });

      card.style.display = (genderOk && priceOk && ratingOk && catOk && discountOk) ? 'block' : 'none';
    });
  }

  /* attach listeners for all filters */
  [genderBox, priceBox, ratingBox, categoryBox, discountBox].forEach(group =>
    group.forEach(ch => ch.addEventListener('change', applyFilter))
  );

  /* initial draw */
  applyFilter();

  /* ---------- popup / auth ---------- */
  window.openPopup  = () => document.getElementById('popup').style.display = 'flex';
  window.closePopup = () => document.getElementById('popup').style.display = 'none';

  window.showForm = type => {
    const login  = document.getElementById('loginForm');
    const reg    = document.getElementById('registerForm');
    const loginT = document.getElementById('loginTab');
    const regT   = document.getElementById('registerTab');

    if (type === 'login') {
      login.classList.add('active'); reg.classList.remove('active');
      loginT.classList.add('active'); regT.classList.remove('active');
    } else {
      reg.classList.add('active'); login.classList.remove('active');
      regT.classList.add('active'); loginT.classList.remove('active');
    }
  };

  /* ---------- cart button ---------- */
  const viewCartBtn = document.getElementById('view-cart');
  if (viewCartBtn) viewCartBtn.onclick = () => window.location.href = 'cart.html';

  /* ---------- close popup on outside click ---------- */
  window.onclick = e => {
    if (e.target === document.getElementById('popup')) window.closePopup();
  };

  /* ---------- COLLAPSIBLE FILTERS ---------- */
  const filterGroups = document.querySelectorAll('.filter-group');
  filterGroups.forEach(group => {
    const toggleBtn = group.querySelector('.toggle-btn');
    const content = group.querySelector('.filter-content');
    const key = `filter-${group.querySelector('span').textContent.toLowerCase()}-collapsed`;

    // Load saved state from localStorage
    const isCollapsed = localStorage.getItem(key) === 'true';
    if (isCollapsed) {
      group.classList.add('collapsed');
    }

    toggleBtn.addEventListener('click', () => {
      group.classList.toggle('collapsed');
      const collapsed = group.classList.contains('collapsed');
      localStorage.setItem(key, collapsed);
    });
  });
});

/* ======  THEME TOGGLE  ====== */
const toggle = document.getElementById('themeToggle');
const saved = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', saved);
toggle.checked = saved === 'dark';
toggle.addEventListener('change', () => {
  const theme = toggle.checked ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
});

/* =================  WISHLIST  ================= */
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

function updateWishlistButtons() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    const productName = btn.previousElementSibling.previousElementSibling.querySelector('h3').textContent;
    const isInWishlist = wishlist.some(p => p.name === productName);
    btn.classList.toggle('active', isInWishlist);
  });
}

window.toggleWishlist = function (product) {
  const index = wishlist.findIndex(p => p.name === product.name);
  if (index > -1) {
    wishlist.splice(index, 1);
    alert(`${product.name} removed from wishlist!`);
  } else {
    wishlist.push(product);
    alert(`${product.name} added to wishlist!`);
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistButtons();
  checkForSales();
};

function checkForSales() {
  const onSale = wishlist.filter(p => p.discount > 0);
  if (onSale.length > 0) {
    const message = `Items on sale: ${onSale.map(p => p.name).join(', ')}`;
    if (Notification.permission === 'granted') {
      new Notification('Sale Alert!', { body: message });
    } else {
      alert(message);
    }
  }
}

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}

// Check for sales on load
checkForSales();
updateWishlistButtons(); // Update buttons after products load
