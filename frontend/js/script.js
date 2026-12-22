
/* =========================================
   ABEBE'S PERSONAL PORTFOLIO
========================================= */

console.log("Abebe's Portfolio Loaded Successfully!");

/* =========================================
   1. MOBILE NAVIGATION
========================================= */

const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    // Open and close mobile menu
    menuToggle.addEventListener("click", function () {

        const isOpen = navMenu.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    // Close menu when clicking a navigation link
    navMenu.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            closeMenu();

        });

    });

    // Close menu using Escape key
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {

            closeMenu();

        }

    });

    // Reusable close menu function
    function closeMenu() {

        navMenu.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    }

    // Close mobile menu when returning to desktop
    window.addEventListener("resize", function () {

        if (window.innerWidth > 768) {

            closeMenu();

        }

    });

}


/* =========================================
   2. CONTACT FORM VALIDATION
========================================= */



const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const status = document.getElementById("form-status");
        const submitButton = contactForm.querySelector(
            'button[type="submit"]'
        );

        const formData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            subject: document.getElementById("subject").value,
            message: document.getElementById("message").value
        };

        status.textContent = "Sending message...";
        submitButton.disabled = true;

        try {
            const response = await fetch(
                "https://my-portfolio-gxx2.onrender.com/api/contact",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            const result = await response.json();

            status.textContent = result.message;

            if (response.ok && result.success) {
                contactForm.reset();
            }

        } catch (error) {
            console.error("Submission error:", error);

            status.textContent =
                "Could not connect to the server.";

        } finally {
            submitButton.disabled = false;
        }
    });
}

