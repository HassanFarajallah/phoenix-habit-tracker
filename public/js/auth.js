
const registerForm = document.getElementById("register-form");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        // Prevent the browser from reloading the page
        event.preventDefault();

        const message = document.getElementById("form-message");
        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        // Collect the information entered by the user
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        message.textContent = "";
        submitButton.disabled = true;

        try {
            // Send registration data to our Node.js backend
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.error || "Registration failed.";
                return;
            }

            // Registration was successful
            message.textContent = data.message;
            registerForm.reset();

        } catch (error) {
            message.textContent =
                "Unable to connect to the server. Please try again.";
        } finally {
            submitButton.disabled = false;
        }
    });
}

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const message = document.getElementById("form-message");
        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        message.textContent = "";
        submitButton.disabled = true;

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                message.textContent =
                    data.error || "Login failed.";
                return;
            }

            
            message.textContent = "Login successful!";

            // Redirect the user to their dashboard
            window.location.href = "/dashboard.html";

        } catch (error) {
            message.textContent =
                "Unable to connect to the server.";
        } finally {
            submitButton.disabled = false;
        }
    });
}

