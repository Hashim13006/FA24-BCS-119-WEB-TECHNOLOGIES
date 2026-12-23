(() => {
  const CART_KEY = "etsyCart";
  const MAX_QUANTITY = 99;

  // ---------- Cart ----------

  function getCart() {
    try {
      const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(cart) ? cart : [];
    } catch {
      return [];
    }
  }

  function updateCartCount() {
    const count = getCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

    document.querySelectorAll(".cart-count").forEach((badge) => {
      badge.textContent = count;
      badge.classList.toggle("d-none", count === 0);
    });
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }

  function addToCart(product, quantity = 1) {
    const cart = getCart();
    const existingItem = cart.find((item) => Number(item.id) === Number(product.id));

    if (existingItem) {
      const newQuantity = Number(existingItem.quantity) + Number(quantity);
      existingItem.quantity = Math.min(MAX_QUANTITY, newQuantity);
    } else {
      cart.push({
        id: Number(product.id),
        name: product.name,
        price: Number(product.price),
        image: product.image,
        quantity: Math.min(MAX_QUANTITY, Number(quantity)),
      });
    }

    saveCart(cart);
  }

  // ---------- Header ----------

  function logout() {
    localStorage.removeItem("etsyToken");
    localStorage.removeItem("etsyUser");
    location.href = "index.html";
  }

  function createLogoutButton(authLink) {
    const button = document.createElement("button");
    button.id = "logout-button";
    button.type = "button";
    button.className = authLink.className;
    button.textContent = "Logout";
    authLink.insertAdjacentElement("afterend", button);
    return button;
  }

  function showLoggedIn(authLink, userName) {
    authLink.textContent = userName;
    authLink.href = "#";
    authLink.onclick = (event) => event.preventDefault();

    const logoutButton =
      document.getElementById("logout-button") || createLogoutButton(authLink);

    logoutButton.classList.remove("d-none");
    logoutButton.onclick = logout;
  }

  function showLoggedOut(authLink) {
    authLink.textContent = "Sign in";
    authLink.href = "login.html";
    document.getElementById("logout-button")?.classList.add("d-none");
  }

  function updateHeader() {
    const authLink = document.getElementById("auth-link");
    if (!authLink) return;

    const userName = localStorage.getItem("etsyUser");

    if (userName) {
      showLoggedIn(authLink, userName);
    } else {
      showLoggedOut(authLink);
    }
  }

  // ---------- Setup ----------

  window.Store = { getCart, saveCart, updateCartCount, addToCart };

  document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    updateHeader();
  });
})();
