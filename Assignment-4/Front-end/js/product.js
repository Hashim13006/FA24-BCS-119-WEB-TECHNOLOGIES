document.addEventListener("DOMContentLoaded", async () => {
  const productId = Number(new URLSearchParams(location.search).get("id") || 1);

  const nameElement = document.querySelector("#detail-name");
  const imageElement = document.querySelector("#detail-image");
  const priceElement = document.querySelector("#detail-price");
  const oldPriceElement = document.querySelector("#detail-old-price");
  const addButton = document.querySelector("#detail-add");
  const messageElement = document.querySelector("#page-message");
  const similarGrid = document.querySelector("#grid-similar");

  const formatMoney = (amount) => `USD ${Number(amount).toFixed(2)}`;

  function showMessage(text, type) {
    messageElement.textContent = text;
    messageElement.className = `small mt-3 mb-0 text-${type}`;
  }

  // ---------- Data ----------

  async function loadData() {
    const [productResponse, allResponse] = await Promise.all([
      fetch(`/api/products/${productId}`),
      fetch("/api/products"),
    ]);

    if (!productResponse.ok) {
      throw new Error("Product not found. Return to the homepage and select another item.");
    }

    const product = await productResponse.json();
    const allProducts = allResponse.ok ? await allResponse.json() : [];

    return { product, allProducts };
  }

  // ---------- Main product ----------

  function showProduct(product) {
    nameElement.textContent = product.name;
    imageElement.src = product.image;
    imageElement.alt = product.name;
    priceElement.textContent = formatMoney(product.price);
    oldPriceElement.textContent = formatMoney(product.originalPrice);

    addButton.disabled = false;
    addButton.textContent = "Add to Basket";

    addButton.addEventListener("click", () => {
      const quantity = Number(document.querySelector("#detail-quantity").value) || 1;

      Store.addToCart(product, quantity);
      showMessage(`${quantity} × ${product.name} added to your basket.`, "success");
    });
  }

  // ---------- Similar products ----------

  function createSimilarCard(product) {
    const column = document.createElement("div");
    column.className = "col";

    column.innerHTML = `
      <div class="card h-100 border-0 shadow-sm p-2">
        <a class="text-decoration-none text-dark">
          <img class="card-img-top">
          <div class="card-body px-1">
            <p class="mb-1"></p>
            <strong>${formatMoney(product.price)}</strong>
          </div>
        </a>
        <button class="btn btn-dark btn-sm add-similar" type="button">Add to Basket</button>
      </div>
    `;

    const image = column.querySelector("img");
    image.src = product.image;
    image.alt = product.name;

    column.querySelector("a").href = `product.html?id=${product.id}`;
    column.querySelector("p").textContent = product.name;

    column.querySelector(".add-similar").onclick = () => {
      Store.addToCart(product);
      showMessage(`${product.name} added to your basket.`, "success");
    };

    return column;
  }

  function showSimilarProducts(allProducts) {
    similarGrid.innerHTML = "";

    allProducts
      .filter((product) => Number(product.id) !== productId)
      .slice(0, 4)
      .forEach((product) => similarGrid.appendChild(createSimilarCard(product)));
  }

  // ---------- Error state ----------

  function showError(error) {
    nameElement.textContent = "Product could not be loaded";
    priceElement.textContent = "";
    addButton.disabled = true;
    addButton.textContent = "Product unavailable";
    showMessage(error.message, "danger");
    console.error(error);
  }

  // ---------- Page setup ----------

  try {
    const { product, allProducts } = await loadData();
    showProduct(product);
    showSimilarProducts(allProducts);
  } catch (error) {
    showError(error);
  }
});