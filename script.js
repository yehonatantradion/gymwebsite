// script.js

// ==============================
// 1) הגדרות
// ==============================
const WHATSAPP_NUMBER = "972549958925";

const EMAILJS_PUBLIC_KEY = "8ALIwMMxw_JLaPXus";
const EMAILJS_SERVICE_ID = "service_burx91g";
const EMAILJS_TEMPLATE_ID = "template_yvqwh09";

const GOOGLE_SHEETS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyuEd6BiIkodgz5rHrIqeTCruWYR7VR3YqA_eheUEZzaV0tzmK-hacW7uc4LoWIzvwo/exec";

// ==============================
// 2) אלמנטים
// ==============================
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");
const navLinks = document.querySelectorAll(".nav a");
const year = document.getElementById("year");
const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");
const whatsappLink = document.getElementById("whatsappLink");

// ==============================
// 3) שנה בפוטר
// ==============================
if (year) {
  year.textContent = new Date().getFullYear();
}

// ==============================
// 4) תפריט מובייל
// ==============================
if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
});

// ==============================
// 5) איסוף נתוני הטופס
// ==============================
function getFormData() {
  return {
    from_name: document.querySelector('[name="from_name"]')?.value.trim() || "",
    from_phone: document.querySelector('[name="from_phone"]')?.value.trim() || "",
    from_email: document.querySelector('[name="from_email"]')?.value.trim() || "",
    goal: document.querySelector('[name="goal"]')?.value.trim() || "",
    message: document.querySelector('[name="message"]')?.value.trim() || "",
  };
}

// ==============================
// 6) וואטסאפ חכם
// ==============================
function buildWhatsappMessage() {
  const data = getFormData();

  const text =
`שלום, אני רוצה לקבל פרטים על אימון ניסיון.

שם: ${data.from_name}
טלפון: ${data.from_phone}
אימייל: ${data.from_email}
מטרה: ${data.goal}
הודעה: ${data.message}`;

  return encodeURIComponent(text);
}

function updateWhatsappLink() {
  if (!whatsappLink) return;
  whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsappMessage()}`;
}

["from_name", "from_phone", "from_email", "goal", "message"].forEach((name) => {
  const element = document.querySelector(`[name="${name}"]`);
  if (element) {
    element.addEventListener("input", updateWhatsappLink);
    element.addEventListener("change", updateWhatsappLink);
  }
});

updateWhatsappLink();

// ==============================
// 7) EmailJS Init
// ==============================
if (typeof emailjs !== "undefined") {
  emailjs.init(EMAILJS_PUBLIC_KEY);
} else {
  console.error("EmailJS library not loaded.");
}

// ==============================
// 8) שמירה לגוגל שיטס
// ==============================
async function saveLeadToGoogleSheets(data) {
  try {
    const response = await fetch(GOOGLE_SHEETS_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(data),
      mode: "no-cors",
    });

    return true;
  } catch (error) {
    console.error("Google Sheets Error:", error);
    return false;
  }
}

// ==============================
// 9) שליחת טופס
// ==============================
if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const data = getFormData();

    if (!data.from_name || !data.from_phone || !data.goal) {
      formMessage.textContent = "נא למלא שם, טלפון וסוג מטרה.";
      return;
    }

    submitButton.disabled = true;
    formMessage.textContent = "שולח את הפרטים...";

    try {
      // 1. שליחה למייל
      await emailjs.sendForm(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        contactForm
      );

      // 2. שמירה לגוגל שיטס
      await saveLeadToGoogleSheets(data);

      formMessage.textContent = "הפרטים נשלחו למייל ונשמרו במערכת בהצלחה 🔥";
      contactForm.reset();
      updateWhatsappLink();

    } catch (error) {
      console.error("EmailJS Error:", error);
      formMessage.textContent = "שגיאה בשליחה ❌ בדוק קונסול";
    } finally {
      submitButton.disabled = false;
    }
  });
}