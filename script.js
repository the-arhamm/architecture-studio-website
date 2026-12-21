// Studio Arham Architects demo website
// Mobile menu, animated counters, project filter, cost estimator,
// FAQ accordion, testimonial slider, contact form.

document.addEventListener("DOMContentLoaded", function () {
  setupMobileMenu();
  setupCounters();
  setupProjectFilter();
  setupEstimator();
  setupFaq();
  setupSlider();
  setupContactForm();
});

function setupMobileMenu() {
  var toggle = document.getElementById("menuToggle");
  var nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupCounters() {
  var counters = document.querySelectorAll(".stat-number");
  if (!counters.length) return;

  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var duration = 1400;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }

    window.requestAnimationFrame(step);
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  counters.forEach(function (counter) {
    observer.observe(counter);
  });
}

function setupProjectFilter() {
  var buttons = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-card");
  var noResults = document.getElementById("noResults");
  if (!buttons.length || !cards.length) return;

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      buttons.forEach(function (btn) {
        btn.classList.remove("active");
      });
      button.classList.add("active");

      var filter = button.getAttribute("data-filter");
      var visibleCount = 0;

      cards.forEach(function (card) {
        var matches = filter === "all" || card.getAttribute("data-category") === filter;
        card.classList.toggle("hidden", !matches);
        if (matches) visibleCount++;
      });

      if (noResults) {
        noResults.hidden = visibleCount !== 0;
      }
    });
  });
}

function setupEstimator() {
  var form = document.getElementById("estimatorForm");
  if (!form) return;

  var typeInput = document.getElementById("estimateType");
  var areaInput = document.getElementById("estimateArea");
  var result = document.getElementById("estimateResult");
  var rangeEl = document.getElementById("estimateRange");
  var detailEl = document.getElementById("estimateDetail");

  // Rough demo rates in PKR per square foot.
  var rates = {
    residential: { label: "Residential", low: 4500, high: 6500 },
    commercial: { label: "Commercial", low: 5500, high: 8000 },
    interior: { label: "Interior", low: 2500, high: 4500 }
  };

  var money = new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0
  });

  function setError(input, errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    return !message;
  }

  function validateType() {
    if (!rates[typeInput.value]) {
      return setError(typeInput, "estimateTypeError", "Please select a project type.");
    }
    return setError(typeInput, "estimateTypeError", "");
  }

  function validateArea() {
    var area = Number(areaInput.value);
    if (!areaInput.value.trim() || !isFinite(area) || area <= 0) {
      return setError(areaInput, "estimateAreaError", "Please enter an area greater than zero.");
    }
    if (area > 1000000) {
      return setError(areaInput, "estimateAreaError", "Please enter an area up to 1,000,000 square feet.");
    }
    return setError(areaInput, "estimateAreaError", "");
  }

  typeInput.addEventListener("change", validateType);
  areaInput.addEventListener("blur", validateArea);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    result.hidden = true;

    var checks = [validateType(), validateArea()];
    if (!checks.every(Boolean)) {
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var rate = rates[typeInput.value];
    var area = Number(areaInput.value);
    var lowTotal = Math.round(area * rate.low);
    var highTotal = Math.round(area * rate.high);

    rangeEl.textContent = money.format(lowTotal) + " to " + money.format(highTotal);
    detailEl.textContent =
      rate.label + " project, " + area.toLocaleString("en-PK") +
      " square feet at " + money.format(rate.low) + " to " +
      money.format(rate.high) + " per square foot.";
    result.hidden = false;
  });
}

function setupFaq() {
  var buttons = document.querySelectorAll(".faq-question");
  if (!buttons.length) return;

  function closeItem(button) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", "false");
    if (panel) panel.hidden = true;
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var panel = document.getElementById(button.getAttribute("aria-controls"));
      var willOpen = button.getAttribute("aria-expanded") !== "true";

      buttons.forEach(closeItem);

      if (willOpen && panel) {
        button.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  });
}

function setupSlider() {
  var track = document.getElementById("sliderTrack");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var dotsBox = document.getElementById("sliderDots");
  if (!track || !prevBtn || !nextBtn) return;

  var slides = track.children.length;
  var index = 0;
  var dots = [];

  if (dotsBox) {
    for (var i = 0; i < slides; i++) {
      var dot = document.createElement("button");
      dot.className = "slider-dot";
      dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
      (function (slideIndex) {
        dot.addEventListener("click", function () {
          goTo(slideIndex);
        });
      })(i);
      dotsBox.appendChild(dot);
      dots.push(dot);
    }
  }

  function goTo(newIndex) {
    index = (newIndex + slides) % slides;
    track.style.transform = "translateX(-" + index * 100 + "%)";
    dots.forEach(function (dot, i) {
      dot.classList.toggle("active", i === index);
    });
  }

  prevBtn.addEventListener("click", function () {
    goTo(index - 1);
  });

  nextBtn.addEventListener("click", function () {
    goTo(index + 1);
  });

  goTo(0);
}

function setupContactForm() {
  var form = document.getElementById("contactForm");
  if (!form) return;

  var nameInput = document.getElementById("nameInput");
  var emailInput = document.getElementById("emailInput");
  var typeInput = document.getElementById("typeInput");
  var messageInput = document.getElementById("messageInput");
  var success = document.getElementById("formSuccess");

  function setError(input, errorId, message) {
    var errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    return !message;
  }

  function validateName() {
    if (nameInput.value.trim().length < 2) {
      return setError(nameInput, "nameError", "Please enter your name.");
    }
    return setError(nameInput, "nameError", "");
  }

  function validateEmail() {
    var value = emailInput.value.trim();
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!pattern.test(value)) {
      return setError(emailInput, "emailError", "Please enter a valid email address.");
    }
    return setError(emailInput, "emailError", "");
  }

  function validateType() {
    if (!typeInput.value) {
      return setError(typeInput, "typeError", "Please select a project type.");
    }
    return setError(typeInput, "typeError", "");
  }

  function validateMessage() {
    if (messageInput.value.trim().length < 10) {
      return setError(messageInput, "messageError", "Please add a few details about your project.");
    }
    return setError(messageInput, "messageError", "");
  }

  nameInput.addEventListener("blur", validateName);
  emailInput.addEventListener("blur", validateEmail);
  typeInput.addEventListener("change", validateType);
  messageInput.addEventListener("blur", validateMessage);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    success.hidden = true;

    var checks = [validateName(), validateEmail(), validateType(), validateMessage()];
    var allValid = checks.every(Boolean);

    if (!allValid) {
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    success.hidden = false;
    form.reset();
  });
}
