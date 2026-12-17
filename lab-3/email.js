const emailInput = document.getElementById("emailInput");
const message = document.getElementById("message");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

emailInput.addEventListener("input", function () {
  const value = emailInput.value;

  if (value === "") {
    message.textContent = "";
    message.className = "";
  } else if (emailPattern.test(value)) {
    message.textContent = "✓ Valid email";
    message.className = "valid";
  } else {
    message.textContent = "✗ Invalid email (example: name@example.com)";
    message.className = "invalid";
  }
});