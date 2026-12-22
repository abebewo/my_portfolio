
const API_URL = "https://my-portfolio-gxx2.onrender.com/api/admin";

// ===================================
// ADMIN LOGIN
// ===================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const status = document.getElementById("loginStatus");
        const button = document.getElementById("loginButton");

        status.textContent = "Checking login...";
        status.className = "";
        button.disabled = true;

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed.");
            }

            sessionStorage.setItem("adminToken", data.token);

            status.textContent = "Login successful!";
            status.className = "success";

            window.location.href = "dashboard.html";

        } catch (error) {
            status.textContent = error.message;
            status.className = "error";

        } finally {
            button.disabled = false;
        }
    });
}


// ===================================
// ADMIN DASHBOARD
// ===================================

const messagesTable = document.getElementById("messagesTable");

if (messagesTable) {

    const token = sessionStorage.getItem("adminToken");
    const status = document.getElementById("dashboardStatus");
    const searchInput = document.getElementById("messageSearch");

    let allMessages = [];

    if (!token) {
        window.location.href = "login.html";
    } else {
        loadMessages(token);
        loadStats(token);
    }


    // ===================================
    // LOAD CONTACT MESSAGES
    // ===================================

    async function loadMessages(token) {

        try {
            const response = await fetch(`${API_URL}/messages`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load messages.");
            }

            allMessages = data.messages;

            renderMessages(allMessages);

            status.textContent =
                `Showing ${allMessages.length} contact message(s).`;

            status.className = "success";

        } catch (error) {

            status.textContent = error.message;
            status.className = "error";

            if (
                error.message.toLowerCase().includes("token") ||
                error.message.toLowerCase().includes("authentication")
            ) {
                sessionStorage.removeItem("adminToken");
                window.location.href = "login.html";
            }
        }
    }


// ===================================
// EXPORT MESSAGES TO CSV
// ===================================

const exportButton = document.getElementById("exportMessages");

if (exportButton) {

    exportButton.addEventListener("click", function () {

        if (allMessages.length === 0) {
            alert("There are no messages to export.");
            return;
        }

        const headers = [
            "ID",
            "Name",
            "Email",
            "Subject",
            "Message",
            "Date"
        ];

        // Escape CSV values safely
        function escapeCSV(value) {
            const text = String(value ?? "");

            return '"' + text.replace(/"/g, '""') + '"';
        }

        const rows = allMessages.map(message => [
            message.id,
            message.name,
            message.email,
            message.subject,
            message.message,
            new Date(message.created_at).toLocaleString()
        ]);

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ].join("\r\n");

        // Add UTF-8 BOM for spreadsheet compatibility
        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "portfolio-contact-messages.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });
}


    // ===================================
    // DISPLAY MESSAGES
    // ===================================

    
let currentPage = 1;
const pageSize = 10;
let displayedMessages = [];

const previousPage = document.getElementById("previousPage");
const nextPage = document.getElementById("nextPage");
const pageInfo = document.getElementById("pageInfo");

// DISPLAY MESSAGES WITH PAGINATION
function renderMessages(messages) {

    displayedMessages = messages;
    messagesTable.replaceChildren();

    const totalPages = Math.max(
        1,
        Math.ceil(displayedMessages.length / pageSize)
    );

    if (currentPage > totalPages) {
        currentPage = totalPages;
    }

    const startIndex = (currentPage - 1) * pageSize;

    const pageMessages = displayedMessages.slice(
        startIndex,
        startIndex + pageSize
    );

    if (pageMessages.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No messages found.";

        row.appendChild(cell);
        messagesTable.appendChild(row);
    }

    pageMessages.forEach(message => {

        const row = document.createElement("tr");

        const values = [
            message.id,
            message.name,
            message.email,
            message.subject,
            message.message,
            new Date(message.created_at).toLocaleString()
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        // ACTIONS
        const actionCell = document.createElement("td");

        // VIEW BUTTON
        const viewButton = document.createElement("button");
        viewButton.textContent = "View";
        viewButton.className = "view-button";

        viewButton.addEventListener("click", () => {
            viewMessage(message);
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            deleteMessage(message.id);
        });

        actionCell.appendChild(viewButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        messagesTable.appendChild(row);
    });

    // UPDATE PAGINATION INFORMATION
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;

    previousPage.disabled = currentPage === 1;
    nextPage.disabled = currentPage === totalPages;
}

// PREVIOUS PAGE
previousPage.addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--;
        renderMessages(displayedMessages);
    }
});

// NEXT PAGE
nextPage.addEventListener("click", function () {
    const totalPages = Math.max(
        1,
        Math.ceil(displayedMessages.length / pageSize)
    );

    if (currentPage < totalPages) {
        currentPage++;
        renderMessages(displayedMessages);
    }
});



    // ===================================
    // SEARCH MESSAGES
    // ===================================

    if (searchInput) {

        searchInput.addEventListener("input", function () {

         
            const searchValue = searchInput.value.toLowerCase().trim();

            const filteredMessages = allMessages.filter(message => {

                return (
                    String(message.name).toLowerCase().includes(searchValue) ||
                    String(message.email).toLowerCase().includes(searchValue) ||
                    String(message.subject).toLowerCase().includes(searchValue)
                );

            });
            currentPage = 1;

            renderMessages(filteredMessages);

            status.textContent =
                `Found ${filteredMessages.length} message(s).`;

            status.className = "";
        });
    }


    // ===================================
    // DELETE MESSAGE
    // ===================================

    async function deleteMessage(id) {

        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this message?"
        );

        if (!confirmed) {
            return;
        }

        try {

            const response = await fetch(`${API_URL}/messages/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to delete message.");
            }

            status.textContent = data.message;
            status.className = "success";

            await loadMessages(token);
            await loadStats(token);

        } catch (error) {

            status.textContent = error.message;
            status.className = "error";
        }
    }


    // ===================================
    // VIEW MESSAGE DETAILS
    // ===================================

  
// VIEW MESSAGE DETAILS
function viewMessage(message) {

    document.getElementById("modalId").textContent = message.id;

    document.getElementById("modalName").textContent =
        message.name;

    document.getElementById("modalEmail").textContent =
        message.email;

    document.getElementById("modalSubject").textContent =
        message.subject;

    document.getElementById("modalDate").textContent =
        new Date(message.created_at).toLocaleString();

    document.getElementById("modalMessage").textContent =
        message.message;

    document.getElementById("messageModal").style.display = "flex";
}


// CLOSE MESSAGE MODAL
const closeModal = document.getElementById("closeModal");
const messageModal = document.getElementById("messageModal");

closeModal.addEventListener("click", function () {
    messageModal.style.display = "none";
});

// Close when clicking outside the modal
messageModal.addEventListener("click", function (event) {
    if (event.target === messageModal) {
        messageModal.style.display = "none";
    }
});

// Close using Escape key
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        messageModal.style.display = "none";
    }
});



    // ===================================
    // LOAD DASHBOARD STATISTICS
    // ===================================

    async function loadStats(token) {

        try {

            const response = await fetch(`${API_URL}/stats`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load statistics.");
            }

            document.getElementById("totalMessages").textContent =
                data.stats.totalMessages;

            document.getElementById("todayMessages").textContent =
                data.stats.todayMessages;

        } catch (error) {

            console.error("Statistics error:", error.message);
        }
    }

}


// ===================================
// ADMIN LOGOUT
// ===================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function () {

        sessionStorage.removeItem("adminToken");

        window.location.href = "login.html";

    });
}
