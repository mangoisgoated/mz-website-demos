/**
 * Shared personalization helper for Marco's website template starter kit.
 * Reads company details, brand color, and logo from the URL and updates
 * the entire page automatically.
 */
(function () {
  function cleanParam(value, fallback) {
    if (typeof value !== "string") return fallback;
    var trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }

  function cleanHex(value) {
    if (typeof value !== "string") return "";
    var v = value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
    if (/^[0-9a-fA-F]{6}$/.test(v)) return "#" + v;
    return "";
  }

  function cleanUrl(value) {
    if (typeof value !== "string") return "";
    var v = value.trim();
    if (/^(https?:\/\/|data:image\/|\.\.\/|\/)/i.test(v)) return v;
    return "";
  }

  function hexToRgb(hex) {
    var clean = hex.replace("#", "");
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function darkenHex(hex, amount) {
    var rgb = hexToRgb(hex);
    var f = 1 - amount;
    var r = Math.max(0, Math.round(rgb.r * f));
    var g = Math.max(0, Math.round(rgb.g * f));
    var b = Math.max(0, Math.round(rgb.b * f));
    return (
      "#" +
      [r, g, b]
        .map(function (n) {
          return n.toString(16).padStart(2, "0");
        })
        .join("")
    );
  }

  function lightenHex(hex, amount) {
    var rgb = hexToRgb(hex);
    var r = Math.min(255, Math.round(rgb.r + (255 - rgb.r) * amount));
    var g = Math.min(255, Math.round(rgb.g + (255 - rgb.g) * amount));
    var b = Math.min(255, Math.round(rgb.b + (255 - rgb.b) * amount));
    return (
      "#" +
      [r, g, b]
        .map(function (n) {
          return n.toString(16).padStart(2, "0");
        })
        .join("")
    );
  }

  function pickContrastText(hex) {
    var rgb = hexToRgb(hex);
    // Relative luminance formula for crisp readable button text
    var brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    return brightness > 155 ? "#0b121c" : "#ffffff";
  }

  function digitsOnly(phone) {
    return (phone || "").replace(/[^0-9+]/g, "");
  }

  function makeInitials(name) {
    var words = (name || "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length === 0) return "CO";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function extractShortName(name) {
    var cleaned = (name || "").trim();
    var parts = cleaned.split(/\s+/);
    if (parts.length <= 2) return cleaned;
    return parts.slice(0, 2).join(" ");
  }

  function cityOnly(fullLocation) {
    var raw = (fullLocation || "").trim();
    if (!raw) return "your area";
    return raw.split(",")[0].trim();
  }

  function readCompanyData(defaults) {
    var params = new URLSearchParams(window.location.search);
    var name = cleanParam(params.get("name"), defaults.name);
    var city = cleanParam(params.get("city"), defaults.city);
    var phone = cleanParam(params.get("phone"), defaults.phone);
    var email = cleanParam(params.get("email"), defaults.email);
    var years = cleanParam(params.get("years"), defaults.years);
    var rating = cleanParam(params.get("rating"), defaults.rating);
    var reviews = cleanParam(params.get("reviews"), defaults.reviews);
    var hours = cleanParam(params.get("hours"), defaults.hours);
    var color = cleanHex(params.get("color"));
    var logo = cleanUrl(params.get("logo"));
    var isPreview = params.get("preview") !== "0";

    var hasCustomData = Boolean(
      params.get("name") ||
        params.get("city") ||
        params.get("phone") ||
        params.get("email") ||
        color ||
        logo
    );

    return {
      name: name,
      shortName: extractShortName(name),
      initials: makeInitials(name),
      city: city,
      cityShort: cityOnly(city),
      phone: phone,
      phoneHref: "tel:" + digitsOnly(phone),
      email: email,
      emailHref: "mailto:" + email,
      years: years,
      rating: rating,
      reviews: reviews,
      hours: hours,
      color: color,
      logo: logo,
      hasCustomData: hasCustomData,
      isPreview: isPreview
    };
  }

  function applyBrandColor(color, themeVars) {
    if (!color || !themeVars) return;
    var root = document.documentElement;
    var hover = darkenHex(color, 0.14);
    var soft = lightenHex(color, 0.84);
    var softer = lightenHex(color, 0.93);
    var contrast = pickContrastText(color);

    if (themeVars.primary) root.style.setProperty(themeVars.primary, color);
    if (themeVars.hover) root.style.setProperty(themeVars.hover, hover);
    if (themeVars.soft) root.style.setProperty(themeVars.soft, soft);
    if (themeVars.softer) root.style.setProperty(themeVars.softer, softer);
    if (themeVars.onPrimary) root.style.setProperty(themeVars.onPrimary, contrast);
  }

  function applyBrandLogo(logoUrl, companyName) {
    if (!logoUrl) return;
    var slots = document.querySelectorAll("[data-brand-logo-slot]");
    slots.forEach(function (slot) {
      var img = document.createElement("img");
      img.src = logoUrl;
      img.alt = companyName + " logo";
      img.style.cssText =
        "max-height: 44px; max-width: 170px; width: auto; height: auto; object-fit: contain; display: block;";

      img.onload = function () {
        slot.querySelectorAll("[data-default-mark]").forEach(function (el) {
          el.style.display = "none";
        });
        slot.insertBefore(img, slot.firstChild);
      };
      img.onerror = function () {
        // Keep the built-in clean emblem if the external logo link fails
      };
    });
  }

  function injectPreviewBanner(data) {
    if (!data.isPreview) return;

    var banner = document.createElement("div");
    banner.id = "demo-preview-banner";
    banner.setAttribute("role", "status");
    banner.style.cssText = [
      "position: fixed",
      "bottom: 16px",
      "left: 50%",
      "transform: translateX(-50%)",
      "z-index: 9999",
      "display: flex",
      "align-items: center",
      "gap: 12px",
      "padding: 10px 14px 10px 16px",
      "max-width: calc(100vw - 24px)",
      "background: rgba(17, 24, 39, 0.94)",
      "color: #F9FAFB",
      "border: 1px solid rgba(255, 255, 255, 0.14)",
      "border-radius: 999px",
      "box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28)",
      "font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      "font-size: 13px",
      "line-height: 1.3",
      "backdrop-filter: blur(8px)"
    ].join(";");

    var text = document.createElement("span");
    text.style.cssText = "white-space: nowrap; overflow: hidden; text-overflow: ellipsis;";
    text.textContent = data.hasCustomData
      ? "Preview concept created for " + data.name
      : "Sample preview mode — customize this link in the Link Builder";

    var backLink = document.createElement("a");
    backLink.href = "../index.html";
    backLink.textContent = "Edit link";
    backLink.style.cssText = [
      "color: #93C5FD",
      "text-decoration: none",
      "font-weight: 600",
      "white-space: nowrap"
    ].join(";");

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Hide preview bar");
    closeBtn.textContent = "×";
    closeBtn.style.cssText = [
      "background: rgba(255,255,255,0.12)",
      "color: #FFFFFF",
      "border: none",
      "width: 22px",
      "height: 22px",
      "border-radius: 50%",
      "cursor: pointer",
      "font-size: 15px",
      "line-height: 1",
      "display: inline-flex",
      "align-items: center",
      "justify-content: center",
      "flex-shrink: 0"
    ].join(";");
    closeBtn.addEventListener("click", function () {
      banner.remove();
    });

    banner.appendChild(text);
    if (window.self === window.top) {
      banner.appendChild(backLink);
    }
    banner.appendChild(closeBtn);
    document.body.appendChild(banner);
  }

  function applyPersonalization(defaults) {
    var data = readCompanyData(defaults);

    if (defaults.pageTitleSuffix) {
      document.title = data.name + " | " + defaults.pageTitleSuffix;
    } else {
      document.title = data.name + " — " + data.city;
    }

    document.querySelectorAll("[data-field]").forEach(function (el) {
      var key = el.getAttribute("data-field");
      if (key && data[key] !== undefined && data[key] !== "") {
        el.textContent = data[key];
      }
    });

    document.querySelectorAll("[data-href='phone']").forEach(function (el) {
      el.setAttribute("href", data.phoneHref);
    });

    document.querySelectorAll("[data-href='email']").forEach(function (el) {
      el.setAttribute("href", data.emailHref);
    });

    document.querySelectorAll("[data-year-now]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    applyBrandColor(data.color, defaults.themeVars);
    applyBrandLogo(data.logo, data.name);

    if (window.self === window.top) {
      injectPreviewBanner(data);
    }

    return data;
  }

  function attachDemoForm(formSelector, statusSelector, getSuccessMessage) {
    var form = document.querySelector(formSelector);
    var status = document.querySelector(statusSelector);
    if (!form || !status) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameInput = form.querySelector("input[name='customerName']");
      var customerName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "there";
      status.textContent = getSuccessMessage(customerName);
      status.hidden = false;
      form.reset();
    });
  }

  window.TEMPLATE_KIT = {
    applyPersonalization: applyPersonalization,
    attachDemoForm: attachDemoForm
  };
})();
