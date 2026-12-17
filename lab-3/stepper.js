let quantity = 1;

const minusButton = document.getElementById("minus");
const plusButton = document.getElementById("plus");
const display = document.getElementById("quantity");

plusButton.addEventListener("click", function () {
  quantity = quantity + 1;
  display.textContent = quantity;
});

minusButton.addEventListener("click", function () {
  if (quantity > 1) {
    quantity = quantity - 1;
    display.textContent = quantity;
  }
});