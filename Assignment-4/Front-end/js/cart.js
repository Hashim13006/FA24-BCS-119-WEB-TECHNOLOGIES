document.addEventListener("DOMContentLoaded", () => {
  const cartContainer = document.getElementById("cart-items");
  const totalElement = document.getElementById("cart-total");
  const checkoutForm = document.getElementById("checkout-form");
  const messageElement = document.getElementById("checkout-message");

  const formatMoney = (amount) => `USD ${Number(amount).toFixed(2)}`;
  const getFieldValue = (id) => document.getElementById(id).value.trim();

  function showMessage(text, type) {
    messageElement.textContent = text;
    messageElement.className = `mt-3 text-${type}`;
  }

  // ---------- Cart actions ----------

  function updateQuantity(itemId, value) {
    const quantity = Math.max(1, Math.min(99, Number(value) || 1));

    const updatedCart = Store.getCart().map((item) =>
      item.id === itemId ? { ...item, quantity } : item
    );

    Store.saveCart(updatedCart);
    renderCart();
  }

  function removeItem(itemId) {
    const updatedCart = Store.getCart().filter((item) => item.id !== itemId);

    Store.saveCart(updatedCart);
    renderCart();
  }

  // ---------- Rendering ----------

  function createCartRow(item) {
    const row = document.createElement("div");
    row.className = "d-flex gap-3 align-items-center border-bottom py-3";

    row.innerHTML = `
      <img style="width: 90px; height: 90px; object-fit: cover; border-radius: 8px">
      <div class="flex-grow-1">
        <a class="fw-semibold text-dark text-decoration-none"></a>
        <div>${formatMoney(item.price)}</div>
        <div class="d-flex align-items-center gap-2 mt-2">
          <label class="small">Qty</label>
          <input class="form-control form-control-sm" type="number" min="1" max="99" style="width: 75px">
          <button class="btn btn-sm btn-outline-danger" type="button">Remove</button>
        </div>
      </div>
    `;

    const image = row.querySelector("img");
    const link = row.querySelector("a");
    const quantityInput = row.querySelector("input");
    const removeButton = row.querySelector("button");

    image.src = item.image;
    image.alt = item.name;
    link.href = `product.html?id=${item.id}`;
    link.textContent = item.name;
    quantityInput.value = item.quantity;

    quantityInput.onchange = (event) => updateQuantity(item.id, event.target.value);
    removeButton.onclick = () => removeItem(item.id);

    return row;
  }

  function renderCart() {
    const cart = Store.getCart();
    cartContainer.innerHTML = "";

    if (cart.length === 0) {
      cartContainer.innerHTML = '<p class="text-secondary">Your basket is empty.</p>';
    }

    cart.forEach((item) => cartContainer.appendChild(createCartRow(item)));

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    totalElement.textContent = formatMoney(total);
  }

  // ---------- Checkout ----------

  function getShippingDetails() {
    return {
      name: getFieldValue("name"),
      email: getFieldValue("email"),
      phone: getFieldValue("phone"),
      address: getFieldValue("address"),
    };
  }

  async function placeOrder(cart, shipping, token) {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        items: cart.map(({ id, quantity }) => ({ id, quantity })),
        shipping,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not place order.");
    }

    return data;
  }

  async function handleCheckout(event) {
    event.preventDefault();

    const cart = Store.getCart();
    const token = localStorage.getItem("etsyToken");

    if (cart.length === 0) {
      return showMessage("Your basket is empty.", "danger");
    }

    if (!token) {
      return showMessage("Please sign in before placing an order.", "danger");
    }

    const shipping = getShippingDetails();

    if (Object.values(shipping).some((value) => !value)) {
      return showMessage("Please complete all shipping details.", "danger");
    }

    const submitButton = checkoutForm.querySelector('[type="submit"]');
    submitButton.disabled = true;
    showMessage("Placing your order...", "secondary");

    try {
      const data = await placeOrder(cart, shipping, token);

      Store.saveCart([]);
      renderCart();
      showMessage(`Order placed successfully. Order number: ${data.orderId}`, "success");
    } catch (error) {
      showMessage(error.message, "danger");
    } finally {
      submitButton.disabled = false;
    }
  }

  // ---------- Page setup ----------

  renderCart();

  const savedUser = localStorage.getItem("etsyUser");
  if (savedUser) {
    document.getElementById("name").value = savedUser;
  }

  checkoutForm?.addEventListener("submit", handleCheckout);
});
