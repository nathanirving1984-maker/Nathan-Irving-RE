// Nathan Irving, REALTOR® — small, purposeful motion.
// Everything here is decoration: if this file fails to load, the site still works
// and nothing stays hidden. All motion is skipped for visitors who turn on
// "reduce motion" in their device settings.
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ------------------------------------------------------------------
     1. Count-up numbers (market update stat cards)
     Keeps the original text exactly: "$1.24M", "101%", "1.0", "$609".
     ------------------------------------------------------------------ */
  var NUM_RE = /^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

  function countUp(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    var finalText = el.textContent.trim();
    var m = finalText.match(NUM_RE);
    if (!m || reduceMotion) return;
    var prefix = m[1], numStr = m[2], suffix = m[3];
    var target = parseFloat(numStr.replace(/,/g, ''));
    if (!isFinite(target)) return;
    var decimals = (numStr.split('.')[1] || '').length;
    var useCommas = numStr.indexOf(',') !== -1;
    var duration = 900;
    var start = null;

    // Reserve the final width so the card doesn't jiggle while digits change
    el.style.display = 'inline-block';
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.style.fontVariantNumeric = 'tabular-nums';

    function fmt(v) {
      var s = v.toFixed(decimals);
      if (useCommas) {
        var parts = s.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        s = parts.join('.');
      }
      return prefix + s + suffix;
    }
    function frame(t) {
      if (start === null) start = t;
      var p = Math.min(1, (t - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = p < 1 ? fmt(target * eased) : finalText;
      if (p < 1) requestAnimationFrame(frame);
    }
    el.textContent = fmt(0);
    requestAnimationFrame(frame);
  }

  var countObserver = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 }) : null;

  function watchCounts(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('.stat-value, [data-count-up]').forEach(function (el) {
      if (el.dataset.countWatched) return;
      el.dataset.countWatched = '1';
      if (countObserver) countObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     2. Gentle reveal as sections scroll into view
     Only for things that start below the fold, so nothing on screen at
     load ever blinks out and back in.
     ------------------------------------------------------------------ */
  var REVEAL_SELECTOR = [
    '.service-row', '.option', '.steps li', '.feature', '.contact-card',
    '.split-head', '.portrait', '.post-item', '.fact-list', '.detail-list',
    '.zip-pills', '.quick-links', '.tool-panel', '.tool-result'
  ].join(',');

  var revealObserver = (hasIO && !reduceMotion) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;

  function watchReveals(root) {
    if (!revealObserver) return;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var els = (root.querySelectorAll ? root : document).querySelectorAll(REVEAL_SELECTOR);
    els.forEach(function (el) {
      if (el.dataset.revealWatched) return;
      el.dataset.revealWatched = '1';
      if (el.closest('.site-header, .nav-group-menu')) return;
      if (el.getBoundingClientRect().top < vh * 0.92) return; // already on screen
      // Stagger siblings of the same kind (e.g. three service rows)
      var idx = 0, sib = el.previousElementSibling;
      while (sib && idx < 5) { if (sib.matches && sib.matches(REVEAL_SELECTOR)) idx++; sib = sib.previousElementSibling; }
      el.style.transitionDelay = (idx * 70) + 'ms';
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     3. Sliding highlight for pill groups (Local Data town buttons)
     ------------------------------------------------------------------ */
  function initSlideGroup(group) {
    if (group.dataset.slideReady || reduceMotion) return;
    var indicator = document.createElement('span');
    indicator.className = 'slide-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    group.insertBefore(indicator, group.firstChild);
    group.dataset.slideReady = '1';
    var first = true;

    function move() {
      var active = group.querySelector('.active');
      if (!active) { indicator.style.opacity = '0'; return; }
      if (first) indicator.style.transition = 'none';
      indicator.style.opacity = '1';
      indicator.style.width = active.offsetWidth + 'px';
      indicator.style.height = active.offsetHeight + 'px';
      indicator.style.transform = 'translate(' + active.offsetLeft + 'px,' + active.offsetTop + 'px)';
      if (first) { indicator.offsetWidth; indicator.style.transition = ''; first = false; }
    }
    group.classList.add('has-slide-indicator');
    new MutationObserver(move).observe(group, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    window.addEventListener('resize', move);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(move);
    move();
  }

  function watchSlideGroups(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('[data-slide-group], .town-selector').forEach(initSlideGroup);
  }

  /* ------------------------------------------------------------------
     Run now, and again for anything added later (posts, neighborhoods)
     ------------------------------------------------------------------ */
  function scan(root) {
    watchCounts(root);
    watchReveals(root);
    watchSlideGroups(root);
  }

  function init() {
    scan(document);
    if ('MutationObserver' in window) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        pending = true;
        requestAnimationFrame(function () { pending = false; scan(document); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Exposed for the form-success animation and future use
  window.NIMotion = { countUp: countUp, reduceMotion: reduceMotion };
})();
