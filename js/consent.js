/* Audience measurement only after the visitor agrees. Google Analytics is not
   contacted before that. The choice is kept for 6 months in localStorage and can
   be changed at any time with a [data-consent-open] button.
   Pages that measure visits pass data-analytics-id on this script's tag. */
(() => {
  "use strict";
  const KEY = "dc34-mesure-audience";
  const SIX_MONTHS = 183 * 24 * 60 * 60 * 1000;
  const analyticsId = document.currentScript.dataset.analyticsId;
  let banner = null;
  let opener = null;
  let loaded = false;

  // Storage can be blocked: the visitor is then asked again on the next page.
  const readChoice = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - saved.date < SIX_MONTHS ? saved.choice : null;
    } catch {
      return null;
    }
  };
  const saveChoice = (choice) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice, date: Date.now() }));
    } catch {
      /* Nothing to keep. */
    }
  };

  const startAnalytics = () => {
    if (!analyticsId) return;
    window[`ga-disable-${analyticsId}`] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", analyticsId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 13 * 30 * 24 * 60 * 60,
      cookie_update: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
    document.head.append(script);
  };

  const stopAnalytics = () => {
    if (analyticsId) window[`ga-disable-${analyticsId}`] = true;
    // Analytics sets its cookies on the widest domain it can.
    const parts = location.hostname.split(".");
    const domains = parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`);
    document.cookie
      .split("; ")
      .map((cookie) => cookie.split("=")[0])
      .filter((name) => /^_ga(_|$)/.test(name))
      .forEach((name) =>
        ["", ...domains].forEach((domain) => {
          document.cookie = `${name}=; max-age=0; path=/${domain}`;
        }),
      );
  };

  const close = () => {
    banner.remove();
    banner = null;
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  };

  const choose = (choice) => {
    saveChoice(choice);
    if (choice === "oui") startAnalytics();
    else stopAnalytics();
    close();
  };

  const open = () => {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "consent";
    banner.tabIndex = -1;
    banner.setAttribute("aria-label", "Mesure d’audience");
    banner.innerHTML = `
      <p>Acceptez-vous que Google Analytics dépose des cookies pour mesurer les
        visites du site ? Le site fonctionne aussi sans. Vous pourrez changer
        d’avis avec le lien « Cookies » en bas de page.
        <a href="mentions-legales.html#cookies">En savoir plus</a></p>
      <div class="consent-actions">
        <button type="button" data-choice="non">Refuser</button>
        <button type="button" data-choice="oui">Accepter</button>
      </div>`;
    banner.querySelectorAll("[data-choice]").forEach((button) =>
      button.addEventListener("click", () => choose(button.dataset.choice)),
    );
    document.body.append(banner);
  };

  document.querySelectorAll("[data-consent-open]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () => {
      open();
      opener = button;
      banner.focus();
    });
  });

  const choice = readChoice();
  if (choice === "oui") startAnalytics();
  else if (choice !== "non" && analyticsId) open();
})();
