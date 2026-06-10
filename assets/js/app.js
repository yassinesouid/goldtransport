(function () {
  "use strict";

  const STORAGE_KEY = "aurex-logistics-content";
  const EDIT_MODE_KEY = "aurex-logistics-edit-mode";

  const editToggle = document.getElementById("editToggle");
  const editBanner = document.getElementById("editBanner");
  const resetContent = document.getElementById("resetContent");
  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const contactForm = document.getElementById("contactForm");
  const formNote = document.getElementById("formNote");
  const yearEl = document.getElementById("year");

  const editableEls = document.querySelectorAll("[data-editable]");

  const defaults = {};
  editableEls.forEach((el) => {
    const key = el.dataset.key;
    if (key) defaults[key] = el.innerHTML;
  });

  const FR_TO_EN = [
    ["Pour toute services de transport de luxe dans la ville de Marrakech appelle nous", "For premium transport services, call us today"],
    ["Pourquoi choisir notre agence de transport Touristique à Marrakech City Tours Sahara ?", "Why Choose Aurex Transport?"],
    ["City tours sahara agence de transport Touristique Marrakech Réservez en ligne aujourd'hui et voyagez confortablement lors de votre prochain voyage au Maroc", "Book online today and travel comfortably on your next trip"],
    ["L'agence de transport touristique Marrakech Maroc City Tours Sahara offre des services de transport touristique", "Aurex Transport offers private chauffeur services, airport transfers, tours, and corporate transport."],
    ["Votre Transfert Aéroport de Marrakech Ménara avec prix moins cher", "Airport Transfer at Competitive Rates"],
    ["Voyagez confortablement lors de votre prochain excursion à Marrakech ou séjour au Maroc", "Travel Comfortably on Every Journey"],
    ["Transport touristique Marrakech Maroc", "Transport Services"],
    ["Premium Logistics &amp; Transport Services", "Transport Services"],
    ["Premium Logistics & Transport Services", "Transport Services"],
    ["Réserver aujourd'hui", "Book Today"],
    ["Reserver aujourd'hui", "Book Today"],
    ["Réservation en ligne facile", "Easy Online Booking"],
    ["Réservation en ligne", "Book Online"],
    ["Réserver en ligne", "Book Online"],
    ["Transferts d'aéroport", "Airport Transfers"],
    ["Fêtes de mariage", "Wedding Events"],
    ["Réunions d'affaires", "Business Meetings"],
    ["Vous arriverez à l'heure", "You will arrive on time"],
    ["facilement a arrangé", "Easily arranged"],
    ["Facilement a arrangé", "Easily arranged"],
    ["Offert à court terme", "Available on short notice"],
    ["Chauffeurs professionnels", "Professional Drivers"],
    ["Vaste flotte de véhicules", "Large Vehicle Fleet"],
    ["Paiement en ligne", "Secure TPE Payment"],
    ["Secure Online Payment", "Secure TPE Payment"],
    ["Pay directly online through our secure system", "Pay securely with our onboard TPE card terminal"],
    ["Wifi Gratuit", "Free Wi-Fi"],
    ["Wifi gratuit", "Free Wi-Fi"],
    ["Passagers", "Passengers"],
    ["Bagages", "Baggage"],
    ["Avis de nos clients", "What Our Clients Say"],
    ["À Propos de nous", "About Us"],
    ["Contactez-nous", "Contact Us"],
    ["QUE NOUS SOMME NOUS", "Who We Are"],
    ["Qui sommes nous ?", "About Us"],
    ["Qui sommes nous", "About Us"],
    ["Appelez nous sur :", "Call us:"],
    ["Appelez nous", "Call us"],
    ["ou par Email :", "or Email:"],
    ["par Email :", "or Email:"],
    ["Lundi - dimanche, 8.00am a 7.00pm", "Monday – Sunday, 8:00am to 7:00pm"],
    ["Nous vous répondrons dans les plus brefs délais.", "We reply as soon as possible."],
    ["Tous droits réservés", "All rights reserved"],
    ["Pourquoi choisir", "Why choose"],
    ["Notre flotte", "Our Fleet"],
    ["Excursion", "Route"],
    ["excursion", "route"],
    ["Gratuit", "Free"],
    ["gratuit", "free"],
  ];

  function containsFrench(text) {
    return /[àâäéèêëïîôùûüçœæ]/i.test(text) ||
      /\b(réservation|réserver|notre|nous|vous|pour|avec|dans|excursion|touristique|passagers|bagages|gratuit|chauffeurs|appelez|contactez|propos|agence|voyagez|séjour|mariage|affaires|flotte|paiement|pourquoi|avis|droits)\b/i.test(text);
  }

  function containsNonTransport(text) {
    return /\b(freight|cargo|shipment|warehouse|supply chain|logistics|distribution|forwarding|cold-chain|pharmaceutical|hauler|container)\b/i.test(text) ||
      /Aurex Logistics/i.test(text) ||
      text.includes("Container Hauler");
  }

  function containsForeignLocale(text) {
    return /\b(Los Angeles|California|Harbor Blvd|United States|CA 90021)\b/i.test(text) ||
      /\+1[\s(]/.test(text) ||
      /\+212 6 12 34 56 78/.test(text) ||
      /hello@aurexlogistics\.com/i.test(text) ||
      /Aurex Transport Inc\./i.test(text);
  }

  function translateFrenchToEnglish(text) {
    let result = text;
    FR_TO_EN.forEach(([fr, en]) => {
      result = result.split(fr).join(en);
    });
    return result;
  }

  function migrateLegacyContent(saved) {
    let changed = false;
    Object.keys(saved).forEach((key) => {
      let value = saved[key];
      if (typeof value !== "string") return;

      if (value.includes("Heavy Freight Truck")) {
        saved[key] = defaults[key] !== undefined ? defaults[key] : "Mercedes Class E";
        changed = true;
        return;
      }

      if (value.includes("Container Hauler")) {
        saved[key] = defaults[key] !== undefined ? defaults[key] : "Mercedes Sprinter";
        changed = true;
        return;
      }

      if (containsNonTransport(value) && defaults[key] !== undefined) {
        saved[key] = defaults[key];
        changed = true;
        return;
      }

      if (containsForeignLocale(value) && defaults[key] !== undefined) {
        saved[key] = defaults[key];
        changed = true;
        return;
      }

      if (!containsFrench(value)) return;

      const translated = translateFrenchToEnglish(value);
      if (translated !== value) {
        saved[key] = translated;
        changed = true;
        return;
      }

      if (defaults[key] !== undefined) {
        saved[key] = defaults[key];
        changed = true;
      }
    });
    if (changed) localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    return saved;
  }

  function loadContent() {
    try {
      const saved = migrateLegacyContent(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
      editableEls.forEach((el) => {
        const key = el.dataset.key;
        if (key && saved[key] !== undefined) {
          el.innerHTML = saved[key];
        }
      });
    } catch {
      /* ignore corrupt storage */
    }
  }

  function saveContent() {
    const content = {};
    editableEls.forEach((el) => {
      const key = el.dataset.key;
      if (key) content[key] = el.innerHTML;
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
  }

  function setEditMode(enabled) {
    document.body.classList.toggle("is-editing", enabled);
    editToggle.setAttribute("aria-pressed", String(enabled));
    editBanner.hidden = !enabled;
    localStorage.setItem(EDIT_MODE_KEY, String(enabled));

    editableEls.forEach((el) => {
      el.contentEditable = enabled ? "true" : "false";
      if (!enabled) el.blur();
    });
  }

  function resetToDefaults() {
    if (!confirm("Reset all text to default content? This cannot be undone.")) return;
    localStorage.removeItem(STORAGE_KEY);
    editableEls.forEach((el) => {
      const key = el.dataset.key;
      if (key && defaults[key] !== undefined) {
        el.innerHTML = defaults[key];
      }
    });
    if (window.AurexI18n) {
      const lang = localStorage.getItem(window.AurexI18n.LANG_KEY) || "en";
      window.AurexI18n.applyLanguage(lang);
      if (lang === "en") loadContent();
    }
  }

  /* Hero slider */
  function initHeroSlider() {
    const slides = document.querySelectorAll(".hero__slide");
    const dotsContainer = document.getElementById("heroDots");
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");
    if (!slides.length) return;

    let current = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "hero__dot" + (i === 0 ? " is-active" : "");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", () => goTo(i));
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll(".hero__dot");

    function goTo(index) {
      slides[current].classList.remove("is-active");
      dots[current].classList.remove("is-active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      dots[current].classList.add("is-active");
      resetTimer();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(next, 6000);
    }

    prevBtn.addEventListener("click", prev);
    nextBtn.addEventListener("click", next);
    resetTimer();
  }

  /* Fleet carousel */
  function initCarousel(root) {
    const track = root.querySelector("[data-carousel-track]");
    const prev = root.querySelector("[data-carousel-prev]");
    const next = root.querySelector("[data-carousel-next]");
    if (!track) return;

    const scrollAmount = () => (track.querySelector(".vehicle-card")?.offsetWidth || 300) + 20;

    prev.addEventListener("click", () => {
      track.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
    });
    next.addEventListener("click", () => {
      track.scrollBy({ left: scrollAmount(), behavior: "smooth" });
    });
  }

  /* Testimonial slider */
  function initTestimonialSlider() {
    const items = document.querySelectorAll(".testimonial");
    const prev = document.querySelector("[data-testimonial-prev]");
    const next = document.querySelector("[data-testimonial-next]");
    if (!items.length) return;

    let current = 0;

    function goTo(index) {
      items[current].classList.remove("is-active");
      current = (index + items.length) % items.length;
      items[current].classList.add("is-active");
    }

    prev.addEventListener("click", () => goTo(current - 1));
    next.addEventListener("click", () => goTo(current + 1));
    setInterval(() => goTo(current + 1), 7000);
  }

  /* Init */
  window.__aurexLoadContent = loadContent;

  async function bootstrap() {
    if (window.__aurexLangReady) {
      const lang = await window.__aurexLangReady;
      if (lang === "en") loadContent();
    } else {
      loadContent();
    }

    yearEl.textContent = new Date().getFullYear();

    const savedEditMode = localStorage.getItem(EDIT_MODE_KEY) === "true";
    setEditMode(savedEditMode);

    editToggle.addEventListener("click", () => {
      setEditMode(!document.body.classList.contains("is-editing"));
    });

    resetContent.addEventListener("click", resetToDefaults);

    editableEls.forEach((el) => {
      el.addEventListener("blur", saveContent);
      el.addEventListener("keydown", (e) => {
        const blockTags = el.closest("p, li, .intro p, .feature-box p, .testimonial p, .about__content p, .route-card__body p");
        if (e.key === "Enter" && !blockTags) {
          e.preventDefault();
          el.blur();
        }
      });
    });

    window.addEventListener("scroll", () => {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    }, { passive: true });

    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", (e) => {
        const parent = link.closest(".nav__dropdown");
        if (parent && link.parentElement === parent && window.innerWidth <= 768) {
          e.preventDefault();
          parent.classList.toggle("is-open");
          return;
        }
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formNote.hidden = false;
      contactForm.reset();
      setTimeout(() => { formNote.hidden = true; }, 5000);
    });

    initHeroSlider();
    initCarousel(document.getElementById("fleetCarousel"));
    initTestimonialSlider();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".feature-box, .route-card, .vehicle-card, .highlight-card").forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      observer.observe(el);
    });
  }

  bootstrap();
})();
