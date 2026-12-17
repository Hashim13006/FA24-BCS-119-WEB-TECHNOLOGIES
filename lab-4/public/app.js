const productList = document.getElementById("productList");

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    const products = await response.json();

    products.forEach(function (product) {
      const item = document.createElement("li");
      item.textContent = product.name + " - $" + product.price;
      productList.appendChild(item);
    });
  } catch (error) {
    productList.innerHTML = "<li>Could not load products</li>";
    console.log(error);
  }
}

loadProducts();