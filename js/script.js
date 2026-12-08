
/* =========================
   PORTFOLIO JAVASCRIPT
========================= */

console.log("Abebe's Portfolio Loaded Successfully!");


/* =========================
   CONTACT FORM VALIDATION
========================= */

const contactForm = document.getElementById("contactForm");

const formStatus = document.getElementById("form-status");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim();

        const subject = document.getElementById("subject").value.trim();

        const message = document.getElementById("message").value.trim();

        if (!name || !email || !subject || !message) {

            formStatus.textContent =
                "Please fill in all fields.";

            return;
        }

        formStatus.textContent =
            "Your message is ready. Please connect an email service to send it.";

        contactForm.reset();

    });

}
