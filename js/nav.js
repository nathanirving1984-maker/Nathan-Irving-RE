// Nathan Irving, REALTOR® — nav behavior
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-main-nav]');

  function setMenuOpen(open) {
    if (!nav) return;
    nav.classList.toggle('is-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenuOpen(!nav.classList.contains('is-open'));
    });
  }

  // Highlight the active nav link based on current page filename
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  var links = document.querySelectorAll('[data-main-nav] a');
  links.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      var group = link.closest('[data-nav-group]');
      if (group) group.classList.add('has-active');
    }
  });

  // "Market" dropdown: opens on click/tap (desktop also opens on hover via CSS)
  var groups = document.querySelectorAll('[data-nav-group]');
  function closeGroups(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('is-open');
      var b = g.querySelector('[data-nav-group-toggle]');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  groups.forEach(function (group) {
    var btn = group.querySelector('[data-nav-group-toggle]');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !group.classList.contains('is-open');
      closeGroups(group);
      group.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-nav-group]')) closeGroups();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeGroups(); setMenuOpen(false); }
  });

  // Fill in current year in footer, if present
  var yearEl = document.querySelector('[data-current-year]');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Close menus when a link is tapped
  links.forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
      closeGroups();
    });
  });
});
