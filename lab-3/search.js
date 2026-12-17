const products = [
  "Leather Wallet",
  "Wireless Mouse",
  "Mechanical Keyboard",
  "Desk Lamp",
  "Water Bottle",
  "Backpack",
  "Phone Stand",
  "Notebook",
  "Bluetooth Speaker",
  "Coffee Mug"
];

const searchBox = document.getElementById("searchBox");
const productList = document.getElementById("productList");

function showProducts(list) {
  productList.innerHTML = "";

  if (list.length === 0) {
    productList.innerHTML = "<li>No products found</li>";
    return;
  }

  list.forEach(function (name) {
    const item = document.createElement("li");
    item.textContent = name;
    productList.appendChild(item);
  });
}

searchBox.addEventListener("input", function () {
  const text = searchBox.value.toLowerCase();

  const matches = products.filter(function (name) {
    return name.toLowerCase().includes(text);
  });

  showProducts(matches);
});

// show the full list when the page first loads
showProducts(products);