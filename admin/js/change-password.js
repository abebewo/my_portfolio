
const API_URL = "http://localhost:5000/api/admin";

const token = sessionStorage.getItem("adminToken");

const form = document.getElementById("changePasswordForm");
const status = document.getElementById("passwordStatus");
const button = document.getElementById("changePasswordButton");

// Check administrator login
if (!token) {
    window.location.href = "login.html";
}

// Change password form
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    // Check password length
    if (newPassword.length < 12) {
        status.textContent =
            "New password must contain at least 12 characters.";
        return;
    }

    // Check password confirmation
    if (newPassword !== confirmPassword) {
        status.textContent = "New passwords do not match.";
        return;
    }

    button.disabled = true;
    button.textContent = "Changing Password...";
    status.textContent = "";

    try {
        const response = await fetch(
            `${API_URL}/change-password`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Password change failed.");
        }

        status.textContent = data.message;
        status.style.color = "#22c55e";

        // Clear the old login session
        sessionStorage.removeItem("adminToken");

        form.reset();

        // Redirect to login
        setTimeout(() => {
            window.location.href = "login.html";
        }, 2000);

    } catch (error) {
        status.textContent = error.message;
        status.style.color = "#ef4444";

        button.disabled = false;
        button.textContent = "Change Password";
    }
});

// Logout
const logoutButton = document.getElementById("passwordLogout");

logoutButton.addEventListener("click", function () {
    sessionStorage.removeItem("adminToken");
});
