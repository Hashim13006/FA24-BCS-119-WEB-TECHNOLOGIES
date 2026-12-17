// =========================================
// 1. CART DATA
// =========================================

// Products will be loaded from products.json.
let products = [];

// The cart is an array in memory.
// localStorage keeps it available between page loads.
let cart = loadCart();

function loadCart() {
    try {
        const savedCart = localStorage.getItem("etsyCart");
        const parsedCart = savedCart ? JSON.parse(savedCart) : [];

        return Array.isArray(parsedCart) ? parsedCart : [];
    } catch (error) {
        return [];
    }
}

function saveCart() {
    try {
        localStorage.setItem("etsyCart", JSON.stringify(cart));
    } catch (error) {
        alert("The cart could not be saved between pages.");
    }

    updateCartCount();
}

function updateCartCount() {
    const count = cart.reduce((total, item) => {
        return total + item.quantity;
    }, 0);

    document.querySelectorAll(".cart-count").forEach((badge) => {
        badge.textContent = count;
    });
}

function formatPrice(price) {
    return `USD ${Number(price).toFixed(2)}`;
}


// =========================================
// 2. LOAD PRODUCTS WITH FETCH
// =========================================

async function loadProducts() {
    try {
        const response = await fetch("products.json");

        if (!response.ok) {
            throw new Error("Products could not be loaded.");
        }

        products = await response.json();

        renderProductGrid("grid-jewellery", "jewellery");
        renderProductGrid("grid-gold", "gold");
        renderProductGrid("grid-birthday", "birthday");

        setupProductDetail();
    } catch (error) {
        const jewelleryGrid = document.getElementById("grid-jewellery");
        const detailName = document.getElementById("detail-name");
        const detailPrice = document.getElementById("detail-price");
        const detailButton = document.getElementById("detail-add");

        if (jewelleryGrid) {
            jewelleryGrid.textContent =
                "Products could not be loaded. Run the site using a local server.";
        }

        if (detailName) {
            detailName.textContent = "Product could not be loaded.";
            detailPrice.textContent = "";
            detailButton.textContent = "Unavailable";
        }
    }
}


// =========================================
// 3. HOMEPAGE PRODUCT GRIDS
// =========================================

function renderProductGrid(gridId, category) {
    const grid = document.getElementById(gridId);

    // This grid will not exist on other pages.
    if (!grid) {
        return;
    }

    const categoryProducts = products.filter((product) => {
        return product.category === category;
    });

    grid.innerHTML = categoryProducts.map((product) => {
        // Only the first product has a separate detail page.
        const productName = product.id === 1
            ? `<a href="product.html" class="text-dark text-decoration-none">
                   ${product.name}
               </a>`
            : product.name;

        const productImage = product.id === 1
            ? `<a href="product.html">
                   <img src="${product.image}"
                        class="card-img-top product-img mb-2"
                        alt="${product.name}">
               </a>`
            : `<img src="${product.image}"
                    class="card-img-top product-img mb-2"
                    alt="${product.name}">`;

        return `
            <div class="col">
                <div class="card h-100 border-0 product-card p-2 bg-transparent">
                    ${productImage}

                    <div class="card-body px-1 py-0 d-flex flex-column">
                        <p class="card-title mb-2 text-dark">
                            ${productName}
                        </p>

                        <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
                            <span class="fw-bold text-success">
                                ${formatPrice(product.price)}
                            </span>
                            <span class="text-muted text-decoration-line-through small">
                                ${formatPrice(product.originalPrice)}
                            </span>
                        </div>

                        <button type="button"
                                class="btn btn-dark btn-sm rounded-pill mt-auto add-to-cart"
                                data-id="${product.id}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}


// =========================================
// 4. ADD PRODUCTS TO CART
// =========================================

function addToCart(product, quantity = 1) {
    const existingItem = cart.find((item) => {
        return item.id === product.id;
    });

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }

    saveCart();
}

// This listener also works for cards created after fetch().
document.addEventListener("click", (event) => {
    const button = event.target.closest(".add-to-cart");

    if (!button) {
        return;
    }

    const productId = Number(button.dataset.id);

    const product = products.find((item) => {
        return item.id === productId;
    });

    if (!product) {
        return;
    }

    addToCart(product);

    button.textContent = "Added!";
    setTimeout(() => {
        button.textContent = "Add to Cart";
    }, 1000);
});


// =========================================
// 5. PRODUCT DETAIL PAGE
// =========================================

function setupProductDetail() {
    const button = document.getElementById("detail-add");

    if (!button) {
        return;
    }

    // Product 1 is the necklace shown on the detail page.
    const product = products.find((item) => item.id === 1);

    if (!product) {
        document.getElementById("detail-name").textContent =
            "Product not found.";
        document.getElementById("detail-price").textContent = "";
        button.textContent = "Unavailable";
        return;
    }

    document.getElementById("detail-name").textContent = product.name;
    document.getElementById("detail-price").textContent =
        formatPrice(product.price);
    document.getElementById("detail-old-price").textContent =
        formatPrice(product.originalPrice);

    button.disabled = false;
    button.textContent = "Add to basket";

    button.addEventListener("click", () => {
        const quantity = Number(
            document.getElementById("detail-quantity").value
        );

        addToCart(product, quantity);

        button.textContent = "Added to basket!";
        setTimeout(() => {
            button.textContent = "Add to basket";
        }, 1000);
    });
}


// =========================================
// 6. CART PAGE
// =========================================

function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    if (!cartItems || !cartTotal) {
        return;
    }

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <p>
                Your cart is empty.
                <a href="index.html">Continue shopping</a>
            </p>
        `;
    } else {
        // map() creates one HTML block for each cart item.
        cartItems.innerHTML = cart.map((item) => {
            const subtotal = item.price * item.quantity;

            return `
                <div class="d-flex flex-wrap gap-3 border-bottom py-3">
                    <img src="${item.image}"
                         alt="${item.name}"
                         class="rounded-3 cart-item-img">

                    <div class="flex-grow-1">
                        <h3 class="h6 fw-bold">${item.name}</h3>
                        <p class="mb-2">${formatPrice(item.price)} each</p>

                        <label for="quantity-${item.id}"
                               class="form-label small">
                            Quantity
                        </label>

                        <input id="quantity-${item.id}"
                               class="form-control cart-quantity"
                               type="number"
                               min="1"
                               step="1"
                               value="${item.quantity}"
                               data-id="${item.id}">

                        <p class="mt-2 mb-2 fw-semibold">
                            Subtotal: ${formatPrice(subtotal)}
                        </p>

                        <button type="button"
                                class="btn btn-sm btn-outline-danger remove-item"
                                data-id="${item.id}">
                            Remove
                        </button>
                    </div>
                </div>
            `;
        }).join("");
    }

    // Calculate in cents to avoid floating-point rounding problems.
    const totalCents = cart.reduce((total, item) => {
        return total + Math.round(item.price * 100) * item.quantity;
    }, 0);

    cartTotal.textContent = formatPrice(totalCents / 100);
}

const cartItemsContainer = document.getElementById("cart-items");

if (cartItemsContainer) {
    cartItemsContainer.addEventListener("click", (event) => {
        const button = event.target.closest(".remove-item");

        if (!button) {
            return;
        }

        const productId = Number(button.dataset.id);

        // filter() keeps every item except the removed one.
        cart = cart.filter((item) => item.id !== productId);

        saveCart();
        renderCart();
    });

    cartItemsContainer.addEventListener("change", (event) => {
        if (!event.target.classList.contains("cart-quantity")) {
            return;
        }

        const productId = Number(event.target.dataset.id);
        const quantity = Number(event.target.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Please enter a whole quantity of at least 1.");
            renderCart();
            return;
        }

        // map() updates the quantity of the selected item.
        cart = cart.map((item) => {
            if (item.id === productId) {
                return { ...item, quantity: quantity };
            }

            return item;
        });

        saveCart();
        renderCart();
    });
}


// =========================================
// 7. CHECKOUT VALIDATION
// =========================================

const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", (event) => {
        // Keep the page from reloading or submitting.
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const address = document.getElementById("address").value.trim();

        const nameError = document.getElementById("name-error");
        const emailError = document.getElementById("email-error");
        const phoneError = document.getElementById("phone-error");
        const addressError = document.getElementById("address-error");
        const message = document.getElementById("checkout-message");

        // Clear previous errors.
        nameError.textContent = "";
        emailError.textContent = "";
        phoneError.textContent = "";
        addressError.textContent = "";
        message.textContent = "";
        message.className = "mt-3 mb-0";

        let isValid = true;

        if (name.length < 2) {
            nameError.textContent = "Please enter your full name.";
            isValid = false;
        }

        // Simple email format check.
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            emailError.textContent =
                "Enter a valid email, for example name@example.com.";
            isValid = false;
        }

        // Allow digits, spaces, hyphens, parentheses and an optional +.
        const phonePattern = /^\+?[0-9 ()-]+$/;
        const phoneDigits = phone.replace(/\D/g, "");

        if (
            !phonePattern.test(phone) ||
            phoneDigits.length < 7 ||
            phoneDigits.length > 15
        ) {
            phoneError.textContent =
                "Enter a phone number containing 7 to 15 digits.";
            isValid = false;
        }

        if (address.length < 5) {
            addressError.textContent = "Please enter your full address.";
            isValid = false;
        }

        if (cart.length === 0) {
            message.textContent = "Your cart is empty.";
            message.classList.add("text-danger");
            isValid = false;
        }

        if (!isValid) {
            return;
        }

        // Demo only: no order or payment is sent anywhere.
        cart = [];
        saveCart();
        renderCart();
        checkoutForm.reset();

        message.textContent =
            "Demo checkout successful. No payment or order was sent.";
        message.classList.add("text-success");
    });
}


// =========================================
// 8. START THE PAGE
// =========================================

updateCartCount();
renderCart();

// Only pages with product grids or a detail button need product data.
if (
    document.getElementById("grid-jewellery") ||
    document.getElementById("detail-add")
) {
    loadProducts();
}
