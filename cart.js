let cart = JSON.parse(localStorage.getItem('cart')) || [];
const container = document.getElementById('cart-items');
const totalEl = document.getElementById('total');

/* =================  RENDER CART  ================= */
function renderCart() {
  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    totalEl.innerHTML = "";
    return;
  }

  let total = 0;
  container.innerHTML = cart.map((p, index) => {
    total += p.price * p.quantity;
    return `
      <div class="cart-item">
        <img src="${p.image || 'https://via.placeholder.com/100'}" alt="${p.name}" width="100">
        <div>
          <h3>${p.name}</h3>
          <p>₹${p.price}</p>
          <div class="quantity-controls">
            <button onclick="decreaseQuantity(${index})">➖</button>
            <span>${p.quantity}</span>
            <button onclick="increaseQuantity(${index})">➕</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  totalEl.innerHTML = `<strong>Total: ₹${total}</strong>`;
}

/* =================  QUANTITY CONTROLS  ================= */
function increaseQuantity(index) {
  cart[index].quantity += 1;
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

function decreaseQuantity(index) {
  cart[index].quantity -= 1;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCart();
}

/* =================  CHECKOUT FUNCTION  ================= */
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = cart.reduce((sum, p) => sum + p.price * p.quantity, 0);
  localStorage.setItem('cartTotal', total); // Save total for checkout page
  localStorage.setItem('checkoutItems', JSON.stringify(cart)); // Optional: save cart items

  // Redirect to checkout page
  window.location.href = "checkout.html";
}

/* =================  BUY NOW FUNCTION  ================= */
function buyNow(product) {
  localStorage.setItem('buyNowItem', JSON.stringify(product));
  window.location.href = `checkout.html?mode=buynow`;
}

/* =================  INITIAL RENDER  ================= */
renderCart();

/* =================  FIREBASE SIGNUP / LOGIN  ================= */
const signup = document.getElementById('signup');
const login = document.getElementById('login');
const email = document.getElementById('email');
const password = document.getElementById('password');

if (signup && email && password) {
  signup.onclick = () => {
    createUserWithEmailAndPassword(auth, email.value, password.value)
      .then(() => alert('Account created!'))
      .catch(e => alert(e.message));
  };
}

if (login && email && password) {
  login.onclick = () => {
    signInWithEmailAndPassword(auth, email.value, password.value)
      .then(() => alert('Logged in!'))
      .catch(e => alert(e.message));
  };
}

/* =================  POPUP CONTROLS  ================= */
function openPopup() {
  document.getElementById("popup").style.display = "flex";
}

function closePopup() {
  document.getElementById("popup").style.display = "none";
}

function showForm(type) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  if (type === "login") {
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    loginTab.classList.add("active");
    registerTab.classList.remove("active");
  } else {
    loginForm.classList.remove("active");
    registerForm.classList.add("active");
    loginTab.classList.remove("active");
    registerTab.classList.add("active");
  }
}

/* =================  THEME TOGGLE  ================= */
const toggle = document.getElementById('themeToggle');
const saved = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', saved);
if (toggle) toggle.checked = saved === 'dark';

if (toggle) {
  toggle.addEventListener('change', () => {
    const theme = toggle.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  });
}
