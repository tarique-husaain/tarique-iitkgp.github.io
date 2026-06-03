/* ============================================================
   Tarique Hussain — shared helpers used by both pages
   (home → script.js, "Beyond the CV" → personal.js)
   ============================================================ */
window.PF = (function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function safeUrl(u) {
    return /^(https?:|mailto:|tel:|#|\/|[\w./-]+$)/i.test(u || '') ? u : '#';
  }
  function attr(u) { return esc(safeUrl(u)).replace(/"/g, '&quot;'); }
  function isExternal(u) { return /^https?:/.test(u || ''); }
  function newTab(u) { return isExternal(u) ? ' target="_blank" rel="noopener"' : ''; }
  function inlineEsc(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

  function loadJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(r.status); return r.json();
    });
  }

  // Collapsible (or plain) section wrapper
  function section(id, label, inner, opts) {
    opts = opts || {};
    if (opts.collapsible === false) {
      return '<section id="' + id + '" class="fade"><h2 class="s-head">' + esc(label) + '</h2>' + inner + '</section>';
    }
    return '<section id="' + id + '" class="fade"><details' + (opts.open ? ' open' : '') + '>' +
      '<summary class="s-head">' + esc(label) + '<span class="chev" aria-hidden="true"></span></summary>' +
      '<div class="s-body">' + inner + '</div></details></section>';
  }

  // Shared sidebar. opts: { base:'' | 'index.html', active:'home'|'beyond' }
  function renderSidebar(p, opts) {
    opts = opts || {};
    var base = opts.base || '';
    var onBeyond = opts.active === 'beyond';

    var socials = (p.socials || []).map(function (s) {
      return '<a href="' + attr(s.url) + '"' + newTab(s.url) + '>' + esc(s.label) + '</a>';
    }).join('');

    var items = [
      ['about', 'About'], ['experience', 'Experience'], ['writing', 'Writing'],
      ['competitions', 'Kaggle'], ['skills', 'Skills'], ['contact', 'Contact']
    ];
    var nav = items.map(function (n) {
      return '<a href="' + base + '#' + n[0] + '">' + esc(n[1]) + '</a>';
    }).join('');
    nav += '<a href="beyond.html" class="s-nav-feat' + (onBeyond ? ' active' : '') + '">Beyond the CV →</a>';

    var name = onBeyond
      ? '<a class="s-namelink" href="index.html"><h1 class="s-name">' + esc(p.name) + '</h1></a>'
      : '<h1 class="s-name">' + esc(p.name) + '</h1>';

    var avail = p.available
      ? '<p class="s-meta"><span class="s-dot"></span>' + esc(p.availableText || 'Available') + '</p>' : '';

    document.getElementById('sidebar').innerHTML =
      (p.photo ? '<img class="s-photo" src="' + attr(p.photo) + '" alt="Portrait of ' + esc(p.name) + '" width="92" height="92" />' : '') +
      '<div class="s-id">' + name +
        '<p class="s-role">' + esc(p.role) + '</p>' +
        (p.location ? '<p class="s-meta" style="margin-top:.4rem">' + esc(p.location) + '</p>' : '') +
        avail +
      '</div>' +
      '<nav class="s-nav">' + nav + '</nav>' +
      '<div class="s-links">' + socials + '</div>';
  }

  function initFades() {
    var els = document.querySelectorAll('.fade');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // Highlight the in-view section in the nav (only meaningful on same-page anchors)
  function initActiveNav() {
    var links = {};
    document.querySelectorAll('.s-nav a').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var hash = href.indexOf('#') === 0 ? href.slice(1) : null;
      if (hash) links[hash] = a;
    });
    var sections = document.querySelectorAll('main section[id]');
    if (!('IntersectionObserver' in window) || !sections.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          if (links[en.target.id]) links[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  function errorInto(id, msg) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = '<p style="color:#9c4221">' + esc(msg) +
      ' If you opened the file directly, run a local server instead — e.g. <code>python3 -m http.server</code>.</p>';
  }

  return {
    esc: esc, safeUrl: safeUrl, attr: attr, newTab: newTab, inlineEsc: inlineEsc,
    loadJSON: loadJSON, section: section, renderSidebar: renderSidebar,
    initFades: initFades, initActiveNav: initActiveNav, errorInto: errorInto
  };
})();
