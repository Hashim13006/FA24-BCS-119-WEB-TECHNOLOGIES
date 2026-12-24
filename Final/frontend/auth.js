const authForm = document.getElementById("auth-form");
const authMessage = document.getElementById("auth-message");

if (authForm?.dataset.action === "reset-password") {
    const tokenField = authForm.querySelector('[name="token"]');
    if (tokenField) {
        tokenField.value = new URLSearchParams(window.location.search).get("token") || "";
    }
}

if (authForm) {
    authForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const action = authForm.dataset.action;
        const formData = new FormData(authForm);
        const payload = Object.fromEntries(formData.entries());

        authMessage.textContent = "Please wait...";
        authMessage.className = "small mt-2 mb-0 text-secondary";

        const submitButton = authForm.querySelector("button[type='submit']");
        submitButton.disabled = true;

        try {
            const response = await fetch(`/api/auth/${action}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                authMessage.textContent = data.message || "Request failed.";
                authMessage.className = "small mt-2 mb-0 text-danger";
                return;
            }

            if (action === "register") {
                authForm.reset();
                authMessage.textContent = data.message ||
                    "Account created. Check your email to verify your account.";
                authMessage.className = "small mt-2 mb-0 text-success";
            } else if (action === "forgot-password") {
                authForm.reset();
                authMessage.textContent = data.message;
                authMessage.className = "small mt-2 mb-0 text-success";
            } else if (action === "reset-password") {
                authForm.reset();
                authMessage.textContent = data.message;
                authMessage.className = "small mt-2 mb-0 text-success";
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1800);
            } else {
                localStorage.setItem("etsyToken", data.token);
                localStorage.setItem("etsyUser", data.user.name);
                window.location.href = "index.html";
            }
        } catch (error) {
            authMessage.textContent = "Could not reach the server. Please try again.";
            authMessage.className = "small mt-2 mb-0 text-danger";
        } finally {
            submitButton.disabled = false;
        }
    });
}
