/* ============================================================
   Tarique Hussain — Portfolio renderer
   Reads content.json and builds the page. Edit content.json to
   change anything on the site — no need to touch HTML.
   ============================================================ */
(function () {
  'use strict';

  // Tiny helpers -------------------------------------------------
  var esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };
  // allow http(s)/mailto/tel links only
  var safeUrl = function (u) {
    return /^(https?:|mailto:|tel:|\/|[\w./-]+$)/i.test(u || '') ? u : '#';
  };
  var attr = function (u) { return esc(safeUrl(u)).replace(/"/g, '&quot;'); };

  fetch('content.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(function (e) {
      document.getElementById('main').innerHTML =
        '<p style="color:#9c4221">Could not load content.json (' + esc(e.message) +
        '). If you opened the file directly, run a local server instead — e.g. <code>python3 -m http.server</code>.</p>';
    });

  function render(data) {
    document.title = data.profile.name + ' — ' + (data.profile.role || 'Portfolio');
    renderSidebar(data);
    renderContent(data);
    initFades();
    initActiveNav();
  }

  // Sidebar ------------------------------------------------------
  function renderSidebar(data) {
    var p = data.profile;
    var socials = (p.socials || []).map(function (s) {
      return '<a href="' + attr(s.url) + '"' + (/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(s.label) + '</a>';
    }).join('');

    var nav = [
      ['about', 'About'], ['experience', 'Experience'], ['writing', 'Writing'],
      ['competitions', 'Kaggle'], ['skills', 'Skills'], ['contact', 'Contact']
    ].map(function (n) {
      return '<a href="#' + n[0] + '">' + n[1] + '</a>';
    }).join('');

    var avail = p.available
      ? '<p class="s-meta"><span class="s-dot"></span>' + esc(p.availableText || 'Available') + '</p>' : '';

    document.getElementById('sidebar').innerHTML =
      (p.photo ? '<img class="s-photo" src="' + attr(p.photo) + '" alt="Portrait of ' + esc(p.name) + '" width="92" height="92" />' : '') +
      '<div class="s-id">' +
        '<h1 class="s-name">' + esc(p.name) + '</h1>' +
        '<p class="s-role">' + esc(p.role) + '</p>' +
        (p.location ? '<p class="s-meta" style="margin-top:.4rem">' + esc(p.location) + '</p>' : '') +
        avail +
      '</div>' +
      '<nav class="s-nav">' + nav + '</nav>' +
      '<div class="s-links">' + socials + '</div>' +
      '<div class="s-actions">' +
        (p.cv ? '<a class="s-btn" href="' + attr(p.cv) + '" target="_blank" rel="noopener">Download CV ↓</a>' : '') +
      '</div>';
  }

  // Content ------------------------------------------------------
  function renderContent(data) {
    var html = '';

    if (data.profile.tagline)
      html += '<p class="intro fade">' + esc(data.profile.tagline) + '</p>';

    // About
    if (data.about && data.about.length) {
      html += section('about', 'About',
        '<div class="prose">' + data.about.map(function (t) { return '<p>' + inlineEsc(t) + '</p>'; }).join('') + '</div>');
    }

    // Highlights
    if (data.highlights && data.highlights.length) {
      html += '<div class="highlights fade">' + data.highlights.map(function (h) {
        return '<div><div class="hl-value">' + esc(h.value) + '</div><div class="hl-label">' + esc(h.label) + '</div></div>';
      }).join('') + '</div>';
    }

    // Experience
    if (data.experience && data.experience.length) {
      var jobs = data.experience.map(function (j) {
        return '<article class="job">' +
          '<div class="job-top"><span class="job-role">' + esc(j.role) + '</span>' +
            '<span class="job-period">' + esc(j.period) + '</span></div>' +
          '<p class="job-org"><strong>' + esc(j.org) + '</strong>' +
            (j.location ? ' &nbsp;·&nbsp; <em>' + esc(j.location) + '</em>' : '') + '</p>' +
          '<ul>' + (j.points || []).map(function (pt) { return '<li>' + inlineEsc(pt) + '</li>'; }).join('') + '</ul>' +
        '</article>';
      }).join('');
      html += section('experience', 'Experience', jobs);
    }

    // Writing
    if (data.writing && data.writing.length) {
      var posts = data.writing.map(function (w) {
        return '<a class="post" href="' + attr(w.url) + '" target="_blank" rel="noopener">' +
          '<div class="post-meta"><span>' + esc(w.source) + '</span><span>' + esc(w.date) + '</span></div>' +
          '<div class="post-title">' + esc(w.title) + '</div>' +
          '<div class="post-desc">' + inlineEsc(w.desc) + '</div>' +
        '</a>';
      }).join('');
      html += section('writing', 'Featured Writing', posts);
    }

    // Competitions
    if (data.competitions && data.competitions.length) {
      var comps = data.competitions.map(function (c) {
        var title = c.url
          ? '<a href="' + attr(c.url) + '" target="_blank" rel="noopener">' + esc(c.title) + '</a>'
          : esc(c.title);
        return '<div class="comp">' +
          '<div class="comp-medal">' + esc(c.medal || '•') + '</div>' +
          '<div class="comp-rank">' + esc(c.rank) + '</div>' +
          '<div class="comp-title">' + title + '</div>' +
          '<div class="comp-desc">' + esc(c.desc) + '</div>' +
          (c.stack ? '<div class="comp-stack">' + esc(c.stack) + '</div>' : '') +
        '</div>';
      }).join('');
      var course = data.course
        ? '<div class="course"><div class="course-label">' + esc(data.course.label || 'Course') + '</div>' +
          '<div class="course-title">' + esc(data.course.title) + '</div>' +
          '<div class="course-desc">' + esc(data.course.desc) + '</div></div>'
        : '';
      html += section('competitions', 'Kaggle & Projects', comps + course);
    }

    // Skills + tools
    if (data.skills && data.skills.length) {
      var skills = data.skills.map(function (s) {
        return '<div class="skill"><div class="skill-title">' + esc(s.title) + '</div>' +
          '<div class="skill-desc">' + esc(s.desc) + '</div></div>';
      }).join('');
      var tools = (data.tools && data.tools.length)
        ? '<div class="tools">' + data.tools.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
        : '';
      html += section('skills', 'Skills & Tooling', skills + tools);
    }

    // Education
    if (data.education && data.education.length) {
      var edu = data.education.map(function (e) {
        return '<div class="edu"><div><div class="edu-degree">' + esc(e.degree) + '</div>' +
          '<div class="edu-org">' + esc(e.org) + '</div></div>' +
          '<div class="edu-period">' + esc(e.period) + '</div></div>';
      }).join('');
      html += section('education', 'Education', edu);
    }

    // Achievements
    if (data.achievements && data.achievements.length) {
      html += section('achievements', 'Achievements',
        '<ul class="awards">' + data.achievements.map(function (a) { return '<li>' + inlineEsc(a) + '</li>'; }).join('') + '</ul>');
    }

    // Contact
    var p = data.profile;
    var contact = '<div class="prose"><p>Open to conversations about Generative AI, applied research and data-science leadership.</p></div>' +
      '<div class="s-links" style="margin-top:1rem">' +
      (p.email ? '<a href="mailto:' + attr(p.email) + '">' + esc(p.email) + '</a>' : '') +
      (p.phone ? '<a href="tel:' + attr(p.phone.replace(/\s/g, '')) + '">' + esc(p.phone) + '</a>' : '') +
      (p.socials || []).filter(function (s) { return !/^mailto:/.test(s.url); })
        .map(function (s) { return '<a href="' + attr(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>'; }).join('') +
      '</div>';
    html += section('contact', 'Contact', contact);

    var year = new Date().getFullYear();
    html += '<footer class="foot">© ' + year + ' ' + esc(p.name) + ' · Built from Abu Dhabi.</footer>';

    document.getElementById('main').innerHTML = html;
  }

  function section(id, label, inner) {
    return '<section id="' + id + '" class="fade"><h2 class="s-head">' + esc(label) + '</h2>' + inner + '</section>';
  }

  // Light inline markup: **bold** only, everything else escaped
  function inlineEsc(t) {
    return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  // Subtle fade-in on scroll ------------------------------------
  function initFades() {
    var els = document.querySelectorAll('.fade');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  // Highlight current section in sidebar nav --------------------
  function initActiveNav() {
    var links = {};
    document.querySelectorAll('.s-nav a').forEach(function (a) {
      links[a.getAttribute('href').slice(1)] = a;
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
})();
