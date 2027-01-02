// Studio Arham Architects demo website
// Mobile menu, animated counters, project filter and search, project detail modal,
// cost estimator, FAQ accordion, testimonial slider, contact form, back to top button,
// print project list.

document.addEventListener("DOMContentLoaded", function () {
  setupThemeToggle();
  setupMobileMenu();
  setupCounters();
  setupProjectFilter();
  setupPrintProjectList();
  setupProjectModal();
  setupEstimator();
  setupFaq();
  setupSlider();
  setupContactForm();
  setupBackToTop();
});

function setupThemeToggle() {
  var toggle = document.getElementById("themeToggle");
  if (!toggle) return;
  var icon = toggle.querySelector(".theme-toggle-icon");
  var label = toggle.querySelector(".theme-toggle-label");

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function render() {
    var dark = isDark();
    toggle.setAttribute("aria-pressed", dark ? "true" : "false");
    toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    if (icon) icon.innerHTML = dark ? "&#9728;" : "&#9790;";
    if (label) label.textContent = dark ? "Light" : "Dark";
  }

  toggle.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    if (next === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("studio-arham-theme", next);
    } catch (e) {}
    render();
  });

  render();
}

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
  var searchInput = document.getElementById("projectSearch");
  var resultCount = document.getElementById("projectResultCount");
  var categoryCount = document.getElementById("projectCategoryCount");
  var sortSelect = document.getElementById("projectSort");
  var clearButton = document.getElementById("clearProjectFilters");
  var grid = document.getElementById("projectsGrid");
  var originalOrder = Array.prototype.slice.call(cards);
  if (!buttons.length || !cards.length) return;

  var activeFilter = "all";

  function applyFilters() {
    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var visibleCount = 0;
    var categoryCounts = { residential: 0, commercial: 0, interior: 0 };

    cards.forEach(function (card) {
      var matchesCategory =
        activeFilter === "all" || card.getAttribute("data-category") === activeFilter;
      var searchableText = (card.textContent + " " + card.getAttribute("data-category"))
        .replace(/\s+/g, " ")
        .toLowerCase();
      var matchesSearch = !query || searchableText.indexOf(query) !== -1;
      var matches = matchesCategory && matchesSearch;

      card.classList.toggle("hidden", !matches);
      if (matches) {
        visibleCount++;
        var category = card.getAttribute("data-category");
        if (categoryCounts.hasOwnProperty(category)) {
          categoryCounts[category]++;
        }
      }
    });

    if (resultCount) {
      resultCount.textContent =
        "Showing " + visibleCount + " of " + cards.length +
        (cards.length === 1 ? " project" : " projects");
    }

    if (categoryCount) {
      categoryCount.textContent =
        "Residential " + categoryCounts.residential +
        " \u00B7 Commercial " + categoryCounts.commercial +
        " \u00B7 Interior " + categoryCounts.interior;
    }

    if (noResults) {
      noResults.hidden = visibleCount !== 0;
      noResults.textContent = query
        ? "No projects match your search. Try a different project, city or type."
        : "No projects in this category yet.";
    }

    if (clearButton) {
      var hasSort = sortSelect && sortSelect.value !== "featured";
      clearButton.hidden = !(query || activeFilter !== "all" || hasSort);
    }
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      buttons.forEach(function (btn) {
        btn.classList.remove("active");
        btn.setAttribute("aria-pressed", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
      activeFilter = button.getAttribute("data-filter") || "all";
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilters);
  }

  if (clearButton) {
    clearButton.addEventListener("click", function () {
      activeFilter = "all";
      buttons.forEach(function (btn) {
        var isAll = btn.getAttribute("data-filter") === "all";
        btn.classList.toggle("active", isAll);
        btn.setAttribute("aria-pressed", isAll ? "true" : "false");
      });
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "featured";
      if (grid) {
        originalOrder.forEach(function (card) { grid.appendChild(card); });
      }
      applyFilters();
      if (searchInput) searchInput.focus();
    });
  }

  function projectYear(card) {
    var meta = card.querySelector(".project-meta");
    var match = meta ? meta.textContent.match(/(\d{4})/) : null;
    return match ? Number(match[1]) : 0;
  }

  function projectName(card) {
    var title = card.querySelector("h3");
    return title ? title.textContent.trim().toLowerCase() : "";
  }

  if (sortSelect && grid) {
    sortSelect.addEventListener("change", function () {
      var sorted = originalOrder.slice();
      if (sortSelect.value === "newest") {
        sorted.sort(function (a, b) { return projectYear(b) - projectYear(a); });
      } else if (sortSelect.value === "oldest") {
        sorted.sort(function (a, b) { return projectYear(a) - projectYear(b); });
      } else if (sortSelect.value === "name") {
        sorted.sort(function (a, b) {
          return projectName(a) < projectName(b) ? -1 : 1;
        });
      }
      sorted.forEach(function (card) { grid.appendChild(card); });
      applyFilters();
    });
  }

  applyFilters();
}

function setupPrintProjectList() {
  var button = document.getElementById("printProjectList");
  if (!button) return;

  button.addEventListener("click", function () {
    window.print();
  });
}

function setupProjectModal() {

  var backdrop = document.getElementById("projectModalBackdrop");
  var modal = document.getElementById("projectModal");
  var closeBtn = document.getElementById("projectModalClose");
  var artEl = document.getElementById("projectModalArt");
  var categoryEl = document.getElementById("projectModalCategory");
  var titleEl = document.getElementById("projectModalTitle");
  var locationEl = document.getElementById("projectModalLocation");
  var yearEl = document.getElementById("projectModalYear");
  var descriptionEl = document.getElementById("projectModalDescription");
  var copyBtn = document.getElementById("projectModalCopy");
  var copyStatus = document.getElementById("projectModalCopyStatus");
  var cards = document.querySelectorAll(".project-card[data-project]");
  if (!backdrop || !modal || !closeBtn || !cards.length) return;

  var projects = {
    "canal-view-residence": {
      title: "Canal View Residence",
      category: "Residential",
      location: "Faisalabad",
      year: "2025",
      description: "A 10 marla family home planned around a shaded central courtyard, so every room gets daylight without direct summer heat. The roof terrace faces the canal and works as an evening sitting space for the family. Brick screens on the front keep privacy while letting air move through the house."
    },
    "kohinoor-business-hub": {
      title: "Kohinoor Business Hub",
      category: "Commercial",
      location: "Faisalabad",
      year: "2024",
      description: "A four storey office building with a glass front, flexible floor plates and basement parking. Each floor can be split into smaller offices or kept as one open workspace as tenants change. A shaded entrance court gives visitors a clear place to arrive and wait."
    },
    "warm-minimal-living-room": {
      title: "Warm Minimal Living Room",
      category: "Interior",
      location: "Lahore",
      year: "2025",
      description: "A calm family living room built from oak panels, soft lighting and low furniture. Storage is hidden inside the panelled wall so the room stays clear and easy to clean. Warm neutral colours keep the space bright during the day and relaxed at night."
    },
    "brick-courtyard-house": {
      title: "Brick Courtyard House",
      category: "Residential",
      location: "Multan",
      year: "2024",
      description: "An exposed brick home designed for Multan heat, with deep verandas shading every outer wall. Rooms open onto a central courtyard that pulls cooler air through the house in the evening. Thick brick walls slow down heat during the day and need very little maintenance."
    },
    "city-mart-retail-block": {
      title: "City Mart Retail Block",
      category: "Commercial",
      location: "Gujranwala",
      year: "2023",
      description: "A retail block with ground floor shops behind a wide shaded walkway, so customers can browse out of the sun. Upper floors hold offices and storage with a separate entrance from the side street. Large sign bands and clear shopfronts keep every unit easy to find."
    },
    "cafe-terracotta": {
      title: "Cafe Terracotta",
      category: "Interior",
      location: "Islamabad",
      year: "2025",
      description: "A small cafe interior shaped by arches, clay tones and hanging lights. Booth seating along the arched wall gives groups privacy, while loose tables near the counter suit quick coffee visits. Terracotta tiles and lime washed walls keep the room warm without heavy decoration."
    }
  };

  var lastCard = null;
  var currentProject = null;

  function isOpen() {
    return !backdrop.hidden;
  }

  function openModal(card) {
    var project = projects[card.getAttribute("data-project")];
    if (!project) return;

    lastCard = card;
    currentProject = project;
    if (copyStatus) copyStatus.textContent = "";
    if (copyBtn) copyBtn.textContent = "Copy project details";
    titleEl.textContent = project.title;
    categoryEl.textContent = project.category;
    locationEl.textContent = project.location;
    yearEl.textContent = project.year;
    descriptionEl.textContent = project.description;

    var cardArt = card.querySelector(".project-art");
    var artClass = "";
    if (cardArt) {
      cardArt.classList.forEach(function (name) {
        if (name.indexOf("art-") === 0) artClass = name;
      });
    }
    artEl.className = "modal-art" + (artClass ? " " + artClass : "");

    backdrop.hidden = false;
    document.body.classList.add("modal-open");
    closeBtn.focus();
  }

  function closeModal() {
    if (!isOpen()) return;
    backdrop.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastCard) lastCard.focus();
  }

  cards.forEach(function (card) {
    card.addEventListener("click", function () {
      openModal(card);
    });

    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        openModal(card);
      }
    });
  });

  closeBtn.addEventListener("click", closeModal);

  // Copy the open project as plain text, ready to paste anywhere.
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!currentProject) return;
      var text = currentProject.title + "\n" +
        currentProject.category + " - " + currentProject.location +
        " - " + currentProject.year + "\n" + currentProject.description;
      function done(ok) {
        if (copyStatus) {
          copyStatus.textContent = ok
            ? "Project details copied."
            : "Copy failed. Your browser blocked it.";
        }
        copyBtn.textContent = ok ? "Copied" : "Copy project details";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { done(true); },
          function () { done(false); }
        );
      } else {
        var area = document.createElement("textarea");
        area.value = text;
        document.body.appendChild(area);
        area.select();
        var copied = false;
        try { copied = document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(area);
        done(copied);
      }
    });
  }

  backdrop.addEventListener("click", function (event) {
    if (event.target === backdrop) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (!isOpen()) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
    } else if (event.key === "Tab") {
      // Keep focus inside the modal. It cycles between the close
      // button and the copy button while the modal is open.
      event.preventDefault();
      if (copyBtn && document.activeElement === closeBtn && !event.shiftKey) {
        copyBtn.focus();
      } else if (copyBtn && document.activeElement === copyBtn && event.shiftKey) {
        closeBtn.focus();
      } else if (event.shiftKey) {
        (copyBtn || closeBtn).focus();
      } else {
        closeBtn.focus();
      }
    }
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
  var copyBtn = document.getElementById("copyEstimateBtn");
  var copyStatus = document.getElementById("copyEstimateStatus");
  var currentEstimateText = "";
  var copyResetTimer = null;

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

  function setCopyStatus(message) {
    if (copyStatus) copyStatus.textContent = message;
  }

  function clearCurrentEstimate(message) {
    currentEstimateText = "";
    if (copyBtn) {
      copyBtn.disabled = true;
      copyBtn.textContent = "Copy estimate";
    }
    if (copyResetTimer) {
      window.clearTimeout(copyResetTimer);
      copyResetTimer = null;
    }
    setCopyStatus(message || "");
  }

  function fallbackCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  function confirmCopied() {
    setCopyStatus("Estimate copied to clipboard.");
    if (!copyBtn) return;
    copyBtn.textContent = "Copied";
    if (copyResetTimer) window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(function () {
      copyBtn.textContent = "Copy estimate";
      copyResetTimer = null;
    }, 2000);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!currentEstimateText) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(currentEstimateText).then(confirmCopied, function () {
          if (fallbackCopy(currentEstimateText)) {
            confirmCopied();
          } else {
            setCopyStatus("Copy is not available here. The estimate above can be copied manually.");
          }
        });
      } else if (fallbackCopy(currentEstimateText)) {
        confirmCopied();
      } else {
        setCopyStatus("Copy is not available here. The estimate above can be copied manually.");
      }
    });
  }

  typeInput.addEventListener("change", function () {
    validateType();
    if (currentEstimateText) {
      clearCurrentEstimate("Inputs changed. Estimate again before copying.");
    }
  });
  areaInput.addEventListener("input", function () {
    if (currentEstimateText) {
      clearCurrentEstimate("Inputs changed. Estimate again before copying.");
    }
  });
  areaInput.addEventListener("blur", validateArea);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    result.hidden = true;
    clearCurrentEstimate("");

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
    currentEstimateText = [
      "Studio Arham Architects - Project cost estimate",
      "Project type: " + rate.label,
      "Covered area: " + area.toLocaleString("en-PK") + " square feet",
      "Rate: " + money.format(rate.low) + " to " + money.format(rate.high) + " per square foot",
      "Estimated range: " + rangeEl.textContent,
      "Rough demo estimate only. Not a quotation."
    ].join("\n");
    if (copyBtn) copyBtn.disabled = false;
    setCopyStatus("");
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
  var slider = document.getElementById("testimonialSlider");
  var track = document.getElementById("sliderTrack");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var dotsBox = document.getElementById("sliderDots");
  if (!track || !prevBtn || !nextBtn) return;

  var slides = track.children.length;
  var index = 0;
  var dots = [];
  var autoTimer = null;
  var resumeTimer = null;
  var isHovering = false;
  var hasFocus = false;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (dotsBox) {
    for (var i = 0; i < slides; i++) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot";
      dot.setAttribute("aria-label", "Go to testimonial " + (i + 1));
      (function (slideIndex) {
        dot.addEventListener("click", function () {
          goTo(slideIndex);
          pauseAfterInteraction();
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
      if (i === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  function canAutoAdvance() {
    return slides > 1 && !isHovering && !hasFocus && !document.hidden && !reduceMotion.matches;
  }

  function stopAutoAdvance() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoAdvance() {
    stopAutoAdvance();
    if (!canAutoAdvance()) return;
    autoTimer = window.setInterval(function () {
      goTo(index + 1);
    }, 5000);
  }

  function pauseAfterInteraction() {
    stopAutoAdvance();
    if (resumeTimer) window.clearTimeout(resumeTimer);
    resumeTimer = window.setTimeout(function () {
      resumeTimer = null;
      startAutoAdvance();
    }, 10000);
  }

  prevBtn.addEventListener("click", function () {
    goTo(index - 1);
    pauseAfterInteraction();
  });

  nextBtn.addEventListener("click", function () {
    goTo(index + 1);
    pauseAfterInteraction();
  });

  [slider, dotsBox].forEach(function (area) {
    if (!area) return;
    area.addEventListener("mouseenter", function () {
      isHovering = true;
      stopAutoAdvance();
    });
    area.addEventListener("mouseleave", function () {
      isHovering = false;
      if (!resumeTimer) startAutoAdvance();
    });
    area.addEventListener("focusin", function () {
      hasFocus = true;
      stopAutoAdvance();
    });
    area.addEventListener("focusout", function (event) {
      if (!area.contains(event.relatedTarget)) {
        hasFocus = false;
        if (!resumeTimer) startAutoAdvance();
      }
    });
    area.addEventListener("touchstart", pauseAfterInteraction, { passive: true });
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAutoAdvance();
    } else if (!resumeTimer) {
      startAutoAdvance();
    }
  });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", startAutoAdvance);
  }

  goTo(0);
  startAutoAdvance();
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

function setupBackToTop() {
  var button = document.getElementById("backToTop");
  if (!button) return;

  function toggleButton() {
    button.hidden = window.scrollY <= 400;
  }

  window.addEventListener("scroll", toggleButton, { passive: true });
  toggleButton();

  button.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
