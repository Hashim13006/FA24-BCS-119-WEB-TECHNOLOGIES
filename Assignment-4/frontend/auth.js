const form = document.getElementById("auth-form");
const message = document.getElementById("auth-message");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const action = form.dataset.action; // "login" or "register"
    const payload = Object.fromEntries(new FormData(form));

    message.textContent = "Please wait...";

    try {
        const response = await fetch(`/api/auth/${action}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message;
            return;
        }

        if (action === "register") {
            form.reset();
            message.textContent = "Account created. You can now sign in.";
        } else {
            localStorage.setItem("etsyToken", data.token);
            localStorage.setItem("etsyUser", data.user.name);
            window.location.href = "index.html";
        }
    } catch (error) {
        message.textContent = "Could not reach the server.";
    }
});