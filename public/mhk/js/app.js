/* =========================================================
   Mummy's Heritage Kitchen — Full JavaScript (js/app.js)
   ========================================================= */

const SUPABASE_URL = "https://otkemrbojhiwjhzxqtlh.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__rRrSLPbcKLcoab-LwXWuw_jxZgy0eb";
const WHATSAPP_NUMBER = "254702729048";
const DELIVERY_FEE = 100;
const IMAGE_DIR = "images";
const FALLBACK_IMAGE = `${IMAGE_DIR}/logo.webp`;

const supabaseClient =
  window.supabase && !SUPABASE_ANON_KEY.includes("PASTE_")
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

const $ = (id) => document.getElementById(id);

const MENU = [
  {
    id: "chips-masala",
    name: "Masala Chips",
    category: "chips",
    price: 250,
    badge: "Bestseller",
    rating: "4.9 (120)",
    description: "Crispy chips tossed in tangy mum's masala sauce.",
    image: `${IMAGE_DIR}/masala-chips.webp`
  },
  {
    id: "chips-reg",
    name: "Plain Chips",
    category: "chips",
    price: 150,
    badge: "",
    rating: "4.8 (96)",
    description: "Golden, crispy & lightly salted. Kuresoi potatoes.",
    image: `${IMAGE_DIR}/plain-chips.webp`
  },
  {
    id: "combo-burger",
    name: "Burger Combo",
    category: "combos",
    price: 450,
    badge: "Value Combo",
    rating: "4.9 (88)",
    description: "Juicy beef burger + chips + soda.",
    image: `${IMAGE_DIR}/burger-combo.webp`
  },
  {
    id: "drink-chai",
    name: "Spiced Chai",
    category: "drinks",
    price: 80,
    badge: "",
    rating: "4.7 (64)",
    description: "Slow-brewed with ginger, cinnamon & love.",
    image: `${IMAGE_DIR}/spiced-chai.webp`
  },
  {
    id: "combo-kuku",
    name: "Chips Kuku",
    category: "combos",
    price: 350,
    badge: "Student Favourite",
    rating: "4.9 (102)",
    description: "Chips with spiced chicken.",
    image: `${IMAGE_DIR}/chips-kuku.webp`
  },
  {
    id: "combo-samosas",
    name: "Crispy Samosas",
    category: "combos",
    price: 150,
    badge: "",
    rating: "4.8 (83)",
    description: "Golden samosas with kachumbari.",
    image: `${IMAGE_DIR}/samosas.webp`
  },
  {
    id: "drink-lemon",
    name: "Fresh Lemonade",
    category: "drinks",
    price: 90,
    badge: "",
    rating: "4.7 (38)",
    description: "Chilled citrus cooler.",
    image: `${IMAGE_DIR}/fresh-lemonade.webp`
  },
  {
    id: "drink-soda",
    name: "Chilled Soda",
    category: "drinks",
    price: 70,
    badge: "",
    rating: "4.6 (90)",
    description: "Assorted cold sodas.",
    image: `${IMAGE_DIR}/soda-variety.webp`
  }
];

/* =========================================================
   State & Helpers
   ========================================================= */
let cart = JSON.parse(localStorage.getItem("mhk_cart") || "[]");
let currentUser = null;
let pendingProfile = null;
let activeCat = "all";

const normalizePhone = (p = "") => {
  p = p.replace(/\D/g, "");
  return p.startsWith("254") ? "0" + p.slice(3) : p;
};

const isValidPhone = (p) => /^0[17]\d{8}$/.test(p);

const getStamps = () =>
  Math.min(6, parseInt(localStorage.getItem("mhk_stamps") || "0", 10));

function renderStamps() {
  const el = $("stamps");
  if (!el) return;
  const count = getStamps();
  el.innerHTML = Array.from({ length: 6 }, (_, i) => {
    const on = i < count;
    return `<span class="stamp ${on ? "on" : ""}">${on ? "★" : i + 1}</span>`;
  }).join("");
}

function addStamp() {
  const s = getStamps() >= 6 ? 0 : getStamps() + 1;
  localStorage.setItem("mhk_stamps", String(s));
  renderStamps();
  return s;
}

function getExtras() {
  const extras = [];
  if ($("extra-cheese")?.checked) extras.push({ name: "Extra cheese", price: 50 });
  if ($("extra-sauce")?.checked) extras.push({ name: "Extra masala sauce", price: 30 });
  return extras;
}

function cartTotal() {
  let total =
    cart.reduce((sum, i) => sum + i.price * i.qty, 0) +
    getExtras().reduce((sum, e) => sum + e.price, 0);
  if ($("fulfilment")?.value === "Delivery" && cart.length) {
    total += DELIVERY_FEE;
  }
  return total;
}

function goCart() {
  $("cart")?.scrollIntoView({ behavior: "smooth" });
}

function attachImageFallbacks(root = document) {
  root.querySelectorAll("img[data-fallback]").forEach((img) => {
    img.addEventListener(
      "error",
      () => {
        if (img.dataset.fallbackDone) return;
        img.dataset.fallbackDone = "1";
        img.src = FALLBACK_IMAGE;
      },
      { once: true }
    );
  });
}

/* =========================================================
   Menu Rendering, Search & Filters
   ========================================================= */
function renderMenu() {
  const grid = $("menu-grid");
  if (!grid) return;
  const q = ($("search")?.value || "").toLowerCase();

  grid.innerHTML =
    MENU.filter(
      (i) =>
        (activeCat === "all" || i.category === activeCat) &&
        i.name.toLowerCase().includes(q)
    )
      .map(
        (i) => `
      <article class="card">
        <div class="card-img">
          <img src="${i.image}" alt="${i.name}" data-fallback="1">
          ${i.badge ? `<span class="badge">${i.badge}</span>` : ""}
          <button class="plus" type="button" onclick="addToCart('${i.id}')">+</button>
        </div>
        <div class="card-body">
          <h3>${i.name}</h3>
          <div class="stars">★★★★★ <b>${i.rating}</b></div>
          <p>${i.description}</p>
          <div class="card-foot">
            <span class="price">KES ${i.price}</span>
            <button class="add" type="button" onclick="addToCart('${i.id}')">Add +</button>
          </div>
        </div>
      </article>`
      )
      .join("") || "<p>No items found.</p>";

  attachImageFallbacks(grid);
}

/* =========================================================
   Cart / Tray Management
   ========================================================= */
function addToCart(id) {
  const item = MENU.find((i) => i.id === id);
  if (!item) return;
  const found = cart.find((i) => i.id === id);
  if (found) found.qty += 1;
  else cart.push({ ...item, qty: 1 });
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((x) => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty < 1) cart = cart.filter((x) => x.id !== id);
  renderCart();
}

function renderCart() {
  localStorage.setItem("mhk_cart", JSON.stringify(cart));
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cartTotal();

  if ($("tray-count")) $("tray-count").textContent = String(count);
  if ($("total")) $("total").textContent = String(total);
  if ($("float-tray")) {
    $("float-tray").innerHTML = `🧺 View Tray (${count}) • KES ${total} <b>›</b>`;
  }

  const cartItemsEl = $("cart-items");
  if (!cartItemsEl) return;

  cartItemsEl.innerHTML = cart.length
    ? cart
        .map(
          (i) => `
        <div class="cart-item">
          <span><b>${i.name}</b><br>KES ${i.price} x ${i.qty}</span>
          <span class="qty">
            <button type="button" onclick="changeQty('${i.id}',-1)">-</button>
            ${i.qty}
            <button type="button" onclick="changeQty('${i.id}',1)">+</button>
          </span>
        </div>`
        )
        .join("")
    : "<p>Your tray is empty.</p>";
}

document.querySelectorAll(".filter").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".filter").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    activeCat = b.dataset.cat;
    renderMenu();
  };
});

if ($("search")) $("search").oninput = renderMenu;
["extra-cheese", "extra-sauce", "fulfilment"].forEach((id) => {
  if ($(id)) $(id).onchange = renderCart;
});
if ($("clear-cart")) {
  $("clear-cart").onclick = () => {
    cart = [];
    renderCart();
  };
}

/* =========================================================
   Supabase Auth & OTP (MHK Family Card)
   ========================================================= */
const acctStatus = $("acct-status");

function showAuth(mode) {
  $("login-form")?.classList.toggle("hidden", mode !== "login");
  $("register-form")?.classList.toggle("hidden", mode !== "register");
  $("otp-form")?.classList.add("hidden");
  $("tab-login")?.classList.toggle("active", mode === "login");
  $("tab-register")?.classList.toggle("active", mode === "register");
}

if ($("tab-login")) $("tab-login").onclick = () => showAuth("login");
if ($("tab-register")) $("tab-register").onclick = () => showAuth("register");
if ($("cancel-otp-btn")) $("cancel-otp-btn").onclick = () => showAuth("login");

function setLoggedIn(profile) {
  localStorage.setItem("mhk_profile", JSON.stringify(profile));
  if ($("pickup-name")) $("pickup-name").value = profile.name || "";
  if ($("mpesa-phone")) $("mpesa-phone").value = profile.phone || "";
  $("login-form")?.classList.add("hidden");
  $("register-form")?.classList.add("hidden");
  $("otp-form")?.classList.add("hidden");
  $("account-logged-in")?.classList.remove("hidden");
  if ($("welcome-msg")) {
    $("welcome-msg").textContent = `Welcome, ${profile.name}. You are logged in.`;
  }
}

function setLoggedOut() {
  currentUser = null;
  localStorage.removeItem("mhk_profile");
  $("account-logged-in")?.classList.add("hidden");
  showAuth("login");
}

function showOtp(email, profile = null) {
  pendingProfile = profile;
  $("login-form")?.classList.add("hidden");
  $("register-form")?.classList.add("hidden");
  $("otp-form")?.classList.remove("hidden");
  if ($("otp-email")) $("otp-email").value = email;
  if ($("otp-code")) {
    $("otp-code").value = "";
    $("otp-code").focus();
  }
  if ($("otp-msg")) {
    $("otp-msg").textContent = `We sent a 6 digit code to ${email}. Check inbox and spam.`;
  }
}

async function saveProfile(user, p) {
  if (!supabaseClient) return;
  await supabaseClient.from("profiles").upsert({
    id: user.id,
    full_name: p.name,
    phone: p.phone,
    email: p.email,
    role: "customer"
  });
  await supabaseClient.from("loyalty_stamps").upsert({
    customer_id: user.id,
    stamps: getStamps()
  });
}

async function loadUserProfile(user) {
  currentUser = user;
  if (!supabaseClient) return;
  const { data: profile } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const { data: loyalty } = await supabaseClient
    .from("loyalty_stamps")
    .select("stamps")
    .eq("customer_id", user.id)
    .single();
  if (loyalty) {
    localStorage.setItem("mhk_stamps", String(loyalty.stamps));
    renderStamps();
  }
  setLoggedIn({
    name: profile?.full_name || user.user_metadata?.full_name || user.email,
    phone: profile?.phone || user.user_metadata?.phone || "",
    email: user.email
  });
}

if ($("register-form")) {
  $("register-form").onsubmit = async (e) => {
    e.preventDefault();
    const name = $("reg-name").value.trim();
    const phone = normalizePhone($("reg-phone").value);
    const email = $("reg-email").value.trim().toLowerCase();
    const password = $("reg-password").value;

    if (!name) return (acctStatus.textContent = "Enter full name.");
    if (!isValidPhone(phone)) return (acctStatus.textContent = "Enter valid phone starting 07 or 01.");
    if (password.length < 6) return (acctStatus.textContent = "Password must be at least 6 characters.");
    if (password !== $("reg-password2").value) return (acctStatus.textContent = "Passwords do not match.");
    if (!supabaseClient) return (acctStatus.textContent = "Paste Supabase anon key first.");

    acctStatus.textContent = "Creating account, sending OTP...";
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone } }
    });
    if (error) return (acctStatus.textContent = error.message);
    acctStatus.textContent = "";
    showOtp(email, { name, phone, email });
    if (data.user && data.session) await saveProfile(data.user, { name, phone, email });
  };
}

if ($("login-form")) {
  $("login-form").onsubmit = async (e) => {
    e.preventDefault();
    if (!supabaseClient) return (acctStatus.textContent = "Paste Supabase anon key first.");
    acctStatus.textContent = "Logging in...";
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: $("login-email").value.trim().toLowerCase(),
      password: $("login-password").value
    });
    if (error) return (acctStatus.textContent = error.message);
    await loadUserProfile(data.user);
    acctStatus.textContent = "Logged in successfully.";
  };
}

if ($("login-otp-btn")) {
  $("login-otp-btn").onclick = async () => {
    const email = $("login-email").value.trim().toLowerCase();
    if (!email.includes("@")) {
      return (acctStatus.textContent = "Enter email first, then tap Login with OTP.");
    }
    if (!supabaseClient) return (acctStatus.textContent = "Paste Supabase anon key first.");
    acctStatus.textContent = "Sending OTP...";
    const { error } = await supabaseClient.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false }
    });
    if (error) return (acctStatus.textContent = error.message);
    acctStatus.textContent = "";
    showOtp(email);
  };
}

if ($("resend-otp-btn")) {
  $("resend-otp-btn").onclick = async () => {
    if (!supabaseClient) return (acctStatus.textContent = "Paste Supabase anon key first.");
    const email = $("otp-email").value.trim().toLowerCase();
    const { error } = await supabaseClient.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: !!pendingProfile }
    });
    acctStatus.textContent = error ? error.message : "New code sent.";
  };
}

if ($("otp-form")) {
  $("otp-form").onsubmit = async (e) => {
    e.preventDefault();
    if (!supabaseClient) return (acctStatus.textContent = "Paste Supabase anon key first.");
    const email = $("otp-email").value.trim().toLowerCase();
    const token = $("otp-code").value.trim();
    if (token.length !== 6) return (acctStatus.textContent = "Enter 6 digit code.");
    acctStatus.textContent = "Verifying...";
    let r = await supabaseClient.auth.verifyOtp({ email, token, type: "email" });
    if (r.error) r = await supabaseClient.auth.verifyOtp({ email, token, type: "signup" });
    if (r.error) return (acctStatus.textContent = r.error.message);
    if (pendingProfile) await saveProfile(r.data.user, pendingProfile);
    pendingProfile = null;
    await loadUserProfile(r.data.user);
    acctStatus.textContent = "OTP verified. Welcome to MHK Family Card.";
  };
}

if ($("logout-btn")) {
  $("logout-btn").onclick = async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    setLoggedOut();
    acctStatus.textContent = "Logged out.";
  };
}

if ($("clear-account-btn")) {
  $("clear-account-btn").onclick = async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    localStorage.removeItem("mhk_stamps");
    renderStamps();
    setLoggedOut();
    acctStatus.textContent = "Saved profile cleared.";
  };
}

/* =========================================================
   Order Saving & WhatsApp Ordering
   ========================================================= */
async function saveOrderToSupabase(order, notes) {
  if (!supabaseClient) return null;
  try {
    const { data, error } = await supabaseClient
      .from("orders")
      .insert({
        customer_id: currentUser?.id || null,
        customer_name: order.name,
        phone: order.phone,
        fulfilment: $("fulfilment").value,
        total: order.total,
        status: "pending",
        pickup_time: $("pickup-time").value || null,
        notes: notes || null
      })
      .select()
      .single();

    if (error) {
      console.error(error);
      return null;
    }

    const items = [
      ...cart.map((i) => ({
        order_id: data.id,
        item_id: i.id,
        item_name: i.name,
        quantity: i.qty,
        unit_price: i.price
      })),
      ...getExtras().map((x) => ({
        order_id: data.id,
        item_id: null,
        item_name: x.name,
        quantity: 1,
        unit_price: x.price
      })),
      ...($("fulfilment").value === "Delivery"
        ? [
            {
              order_id: data.id,
              item_id: null,
              item_name: "Delivery",
              quantity: 1,
              unit_price: DELIVERY_FEE
            }
          ]
        : [])
    ];

    const { error: itemsErr } = await supabaseClient.from("order_items").insert(items);
    if (itemsErr) console.error(itemsErr);

    if (currentUser) {
      await supabaseClient.from("loyalty_stamps").upsert({
        customer_id: currentUser.id,
        stamps: getStamps()
      });
    }
    return data.id;
  } catch (err) {
    console.error(err);
    return null;
  }
}

if ($("whatsapp-btn")) {
  $("whatsapp-btn").onclick = async () => {
    const name = $("pickup-name").value.trim();
    const phone = normalizePhone($("mpesa-phone").value);
    const notes = $("notes").value.trim();

    if (!cart.length) return ($("order-status").textContent = "Add items to cart first.");
    if (!name) return ($("order-status").textContent = "Enter your name.");
    if (!isValidPhone(phone)) {
      return ($("order-status").textContent = "Enter valid phone starting 07 or 01.");
    }

    const order = { name, phone, total: cartTotal() };
    addStamp();
    const orderId = await saveOrderToSupabase(order, notes);

    const lines = cart.map((i) => `${i.qty} x ${i.name} = KES ${i.price * i.qty}`);
    getExtras().forEach((x) => lines.push(`1 x ${x.name} = KES ${x.price}`));
    if ($("fulfilment").value === "Delivery") lines.push(`Delivery = KES ${DELIVERY_FEE}`);

    const msg =
      `Hello Mummy's Heritage Kitchen, I want to order:\n\n${lines.join("\n")}` +
      `\n\nTotal: KES ${order.total}\nName: ${name}\nPhone: ${phone}` +
      `\n${$("fulfilment").value}: ${$("pickup-time").value || "ASAP"}` +
      `\nNotes: ${notes || "None"}${orderId ? `\nOrder ID: ${orderId}` : ""}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      "_blank"
    );
    $("order-status").textContent = "Order saved. Complete sending on WhatsApp.";
  };
}

/* =========================================================
   Startup
   ========================================================= */
attachImageFallbacks();
renderMenu();
renderCart();
renderStamps();

(async () => {
  const saved = JSON.parse(localStorage.getItem("mhk_profile") || "null");
  if (saved?.name) setLoggedIn(saved);
  if (supabaseClient) {
    const { data } = await supabaseClient.auth.getSession();
    if (data.session?.user) await loadUserProfile(data.session.user);
  }
})();