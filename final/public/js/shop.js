document.querySelectorAll(".add-to-cart").forEach((button) => {
  button.addEventListener("click", () => {
    const { id, name, price, image } = button.dataset;
    const quantity = Number(document.querySelector("#detail-quantity")?.value) || 1;
    Store.addToCart({ id, name, price, image }, quantity);
    button.textContent = "Added";
  });
});
