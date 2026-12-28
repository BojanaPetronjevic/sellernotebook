/* Seller Notebook – cookie message and Google Analytics.
   Plain JavaScript, no libraries. Everything you may want to change is in ANALYTICS_SETTINGS.
   Google Analytics loads only after a visitor clicks "Accept". Before that, nothing is sent to Google. */

var ANALYTICS_SETTINGS = {
  measurementId: 'G-YQ0Q5N047X',          // from Google Analytics → Admin → Data streams
  siteHostname: 'sellernotebook.com',     // Analytics loads only here, never on a local preview
  choiceStorageKey: 'seller-notebook-analytics-choice',
  choiceValidDays: 180,                   // ask again after this many days
  messageText: 'Can we use Google Analytics cookies? They show us which guides people read. The site works the same either way.',
  acceptText: 'Accept',
  declineText: 'No thanks'
};

(function () {
  function readSavedChoice() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(ANALYTICS_SETTINGS.choiceStorageKey));
      var maximumAge = ANALYTICS_SETTINGS.choiceValidDays * 24 * 60 * 60 * 1000;
      if (saved && Date.now() - saved.savedAt < maximumAge) {
        return saved.choice;
      }
    } catch (error) { /* storage is blocked or empty: ask again */ }
    return null;
  }

  function saveChoice(choice) {
    try {
      window.localStorage.setItem(ANALYTICS_SETTINGS.choiceStorageKey, JSON.stringify({ choice: choice, savedAt: Date.now() }));
    } catch (error) { /* storage is blocked: the choice lasts for this page only */ }
  }

  function loadGoogleAnalytics() {
    window['ga-disable-' + ANALYTICS_SETTINGS.measurementId] = false;
    if (window.location.hostname !== ANALYTICS_SETTINGS.siteHostname || document.getElementById('google-analytics-script')) {
      return;
    }
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', ANALYTICS_SETTINGS.measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var script = document.createElement('script');
    script.id = 'google-analytics-script';
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ANALYTICS_SETTINGS.measurementId;
    document.head.appendChild(script);
  }

  function stopGoogleAnalytics() {
    window['ga-disable-' + ANALYTICS_SETTINGS.measurementId] = true;
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.' + ANALYTICS_SETTINGS.siteHostname;
      }
    });
  }

  function createChoiceButton(text, choice, message) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'cookie-message-button';
    button.textContent = text;
    button.addEventListener('click', function () {
      saveChoice(choice);
      message.remove();
      if (choice === 'accepted') {
        loadGoogleAnalytics();
      } else {
        stopGoogleAnalytics();
      }
    });
    return button;
  }

  function showCookieMessage() {
    if (document.querySelector('.cookie-message')) {
      return;
    }
    var message = document.createElement('section');
    message.className = 'cookie-message';
    message.setAttribute('aria-label', 'Cookie choice');

    var text = document.createElement('p');
    text.textContent = ANALYTICS_SETTINGS.messageText + ' ';
    var privacyLink = document.createElement('a');
    privacyLink.href = '/privacy/';
    privacyLink.textContent = 'Privacy policy';
    text.appendChild(privacyLink);

    var buttons = document.createElement('div');
    buttons.className = 'cookie-message-buttons';
    buttons.appendChild(createChoiceButton(ANALYTICS_SETTINGS.declineText, 'declined', message));
    buttons.appendChild(createChoiceButton(ANALYTICS_SETTINGS.acceptText, 'accepted', message));

    message.appendChild(text);
    message.appendChild(buttons);
    document.body.appendChild(message);
  }

  // Any element with data-cookie-choices opens the message again (used on the Privacy page).
  document.querySelectorAll('[data-cookie-choices]').forEach(function (opener) {
    opener.addEventListener('click', showCookieMessage);
  });

  var savedChoice = readSavedChoice();
  if (savedChoice === 'accepted') {
    loadGoogleAnalytics();
  } else if (savedChoice !== 'declined') {
    showCookieMessage();
  }
})();
