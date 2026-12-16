// Fires GA4 conversion events for lead forms and phone/email clicks.
(function () {
  function fireConversionEvent(formName) {
    if (typeof gtag === 'function') {
      gtag('event', 'generate_lead', {
        form_name: formName,
        page_location: window.location.href
      });
    }
  }

  function handleFormSubmit(form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var statusEl = form.querySelector('.form-status');
      var submitBtn = form.querySelector('button[type="submit"]');
      var formName = form.getAttribute('data-form-name') || 'form';

      if (submitBtn) submitBtn.disabled = true;
      if (statusEl) {
        statusEl.textContent = 'Sending...';
        statusEl.style.color = '';
      }

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (response) {
        if (!response.ok) throw new Error('Submission failed');
        fireConversionEvent(formName);
        var nameField = form.querySelector('[name="name"]');
        var firstName = nameField && nameField.value ? nameField.value.trim().split(/\s+/)[0] : '';
        if (statusEl) statusEl.textContent = '';
        showFormSuccess(form, firstName);
        form.reset();
      }).catch(function () {
        if (statusEl) {
          statusEl.textContent = 'Something went wrong. Please try again or call (415) 209-4864.';
          statusEl.style.color = '#b3261e';
        }
      }).finally(function () {
        if (submitBtn) submitBtn.disabled = false;
      });
    });
  }


  // Replaces the form with a personal thank-you and a checkmark that draws itself.
  function showFormSuccess(form, firstName) {
    var old = form.parentNode.querySelector('.form-success');
    if (old) old.parentNode.removeChild(old);

    var box = document.createElement('div');
    box.className = 'form-success';
    box.setAttribute('role', 'status');
    box.setAttribute('tabindex', '-1');

    var check = '<svg class="form-success-check" viewBox="0 0 52 52" aria-hidden="true">' +
      '<circle class="form-success-circle" cx="26" cy="26" r="24" fill="none"/>' +
      '<path class="form-success-tick" fill="none" d="M15 27.5l7.2 7.2L37.5 19"/></svg>';

    var heading = document.createElement('h3');
    heading.textContent = firstName ? 'Thanks, ' + firstName + '!' : 'Thanks!';
    var msg = document.createElement('p');
    msg.textContent = "Your message is on its way. I'll get back to you personally, usually within one business day. " +
      'If it\'s urgent, call or text me at (415) 209-4864.';
    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'link-arrow form-success-again';
    again.textContent = 'Send another message';
    again.addEventListener('click', function () {
      box.parentNode.removeChild(box);
      form.classList.remove('is-sent');
      var firstInput = form.querySelector('input, select, textarea');
      if (firstInput) firstInput.focus();
    });

    box.innerHTML = check;
    box.appendChild(heading);
    box.appendChild(msg);
    box.appendChild(again);

    form.classList.add('is-sent');
    form.parentNode.insertBefore(box, form.nextSibling);
    box.focus({ preventScroll: true });
    var rect = box.getBoundingClientRect();
    if (rect.top < 80 || rect.bottom > window.innerHeight) {
      box.scrollIntoView({ behavior: (window.NIMotion && window.NIMotion.reduceMotion) ? 'auto' : 'smooth', block: 'center' });
    }
  }

  document.querySelectorAll('form[data-form-name]').forEach(handleFormSubmit);

  function trackClicks(selector, eventName) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.addEventListener('click', function () {
        if (typeof gtag === 'function') {
          gtag('event', eventName, { page_location: window.location.href });
        }
      });
    });
  }

  trackClicks('a[href^="tel:"]', 'phone_click');
  trackClicks('a[href^="mailto:"]', 'email_click');
})();
