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
  var safeUrl = function (u) {
    return /^(https?:|mailto:|tel:|\/|[\w./-]+$)/i.test(u || '') ? u : '#';
  };
  var attr = function (u) { return esc(safeUrl(u)).replace(/"/g, '&quot;'); };
  var isExternal = function (u) { return /^https?:/.test(u || ''); };
  var newTab = function (u) { return isExternal(u) ? ' target="_blank" rel="noopener"' : ''; };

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
    initCompanyHover();
  }

  // Sidebar ------------------------------------------------------
  function renderSidebar(data) {
    var p = data.profile;
    var socials = (p.socials || []).map(function (s) {
      return '<a href="' + attr(s.url) + '"' + newTab(s.url) + '>' + esc(s.label) + '</a>';
    }).join('');

    var nav = [
      ['about', 'About'], ['experience', 'Experience'], ['writing', 'Writing'],
      ['competitions', 'Kaggle'], ['skills', 'Skills'], ['contact', 'Contact']
    ].map(function (n) { return '<a href="#' + n[0] + '">' + n[1] + '</a>'; }).join('');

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

  // ---- Location helpers ----------------------------------------
  function flag(loc) {
    if (/UAE|Emirates|Abu Dhabi|Dubai/i.test(loc)) return '🇦🇪';
    if (/India/i.test(loc)) return '🇮🇳';
    return '📍';
  }
  function cityOf(loc) {
    return String(loc || '').replace(/^Remote\s*[—–-]\s*/i, '').split(',')[0].trim();
  }
  function splitPeriod(p) {
    var parts = String(p || '').split(/[—–]/);
    return { start: (parts[0] || '').trim(), end: (parts[1] || '').trim() };
  }

  // Group consecutive experience entries by company
  function groupByCompany(experience) {
    var groups = [];
    experience.forEach(function (j) {
      var g = groups[groups.length - 1];
      if (g && g.org === j.org) { g.roles.push(j); }
      else { groups.push({ org: j.org, location: j.location, roles: [j] }); }
    });
    return groups;
  }

  // Content ------------------------------------------------------
  function renderContent(data) {
    var html = '';
    var p = data.profile;

    if (p.tagline) html += '<p class="intro fade">' + esc(p.tagline) + '</p>';

    if (data.about && data.about.length) {
      html += section('about', 'About',
        '<div class="prose">' + data.about.map(function (t) { return '<p>' + inlineEsc(t) + '</p>'; }).join('') + '</div>',
        { open: true });
    }

    if (data.highlights && data.highlights.length) {
      html += '<div class="highlights fade">' + data.highlights.map(function (h) {
        return '<div><div class="hl-value">' + esc(h.value) + '</div><div class="hl-label">' + esc(h.label) + '</div></div>';
      }).join('') + '</div>';
    }

    if (data.experience && data.experience.length) {
      html += section('experience', 'Experience', renderExperience(data.experience), { open: true });
    }

    if (data.writing && data.writing.length) {
      var posts = data.writing.map(function (w) {
        return '<a class="post" href="' + attr(w.url) + '"' + newTab(w.url) + '>' +
          '<div class="post-meta"><span>' + esc(w.source) + '</span><span>' + esc(w.date) + '</span></div>' +
          '<div class="post-title">' + esc(w.title) + '</div>' +
          '<div class="post-desc">' + inlineEsc(w.desc) + '</div>' +
        '</a>';
      }).join('');
      html += section('writing', 'Featured Writing', posts, { open: false });
    }

    if (data.competitions && data.competitions.length) {
      html += section('competitions', 'Kaggle & Projects',
        renderCompetitions(data.competitions) + renderCourse(data.course), { open: true });
    }

    if (data.skills && data.skills.length) {
      var skills = data.skills.map(function (s) {
        return '<div class="skill"><div class="skill-title">' + esc(s.title) + '</div>' +
          '<div class="skill-desc">' + esc(s.desc) + '</div></div>';
      }).join('');
      var tools = (data.tools && data.tools.length)
        ? '<div class="tools">' + data.tools.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
        : '';
      html += section('skills', 'Skills & Tooling', skills + tools, { open: false });
    }

    if (data.education && data.education.length) {
      var edu = data.education.map(function (e) {
        return '<div class="edu"><div><div class="edu-degree">' + esc(e.degree) + '</div>' +
          '<div class="edu-org">' + esc(e.org) + '</div></div>' +
          '<div class="edu-period">' + esc(e.period) + '</div></div>';
      }).join('');
      html += section('education', 'Education', edu, { open: false });
    }

    if (data.achievements && data.achievements.length) {
      html += section('achievements', 'Achievements',
        '<ul class="awards">' + data.achievements.map(function (a) { return '<li>' + inlineEsc(a) + '</li>'; }).join('') + '</ul>',
        { open: false });
    }

    var contact = '<div class="prose"><p>Open to conversations about Generative AI, applied research and data-science leadership.</p></div>' +
      '<div class="s-links" style="margin-top:1rem">' +
      (p.email ? '<a href="mailto:' + attr(p.email) + '">' + esc(p.email) + '</a>' : '') +
      (p.phone ? '<a href="tel:' + attr(p.phone.replace(/\s/g, '')) + '">' + esc(p.phone) + '</a>' : '') +
      (p.socials || []).filter(function (s) { return !/^mailto:/.test(s.url); })
        .map(function (s) { return '<a href="' + attr(s.url) + '"' + newTab(s.url) + '>' + esc(s.label) + '</a>'; }).join('') +
      '</div>';
    html += section('contact', 'Contact', contact, { collapsible: false });

    html += '<footer class="foot">© ' + new Date().getFullYear() + ' ' + esc(p.name) + ' · Built from Abu Dhabi.</footer>';

    document.getElementById('main').innerHTML = html;
  }

  // ---- Experience: company groups + timeline + journey ----------
  function renderExperience(experience) {
    var groups = groupByCompany(experience);

    // Location journey (chronological: oldest → newest, newest = "Now")
    var legs = groups.map(function (g, i) { return { g: g, i: i }; }).reverse();
    var journey = '<div class="journey fade" aria-label="Career locations">' +
      legs.map(function (leg, idx) {
        var now = idx === legs.length - 1;
        return (idx ? '<span class="journey-sep" aria-hidden="true">→</span>' : '') +
          '<span class="leg' + (now ? ' leg--now' : '') + '" data-co="' + leg.i + '">' +
            '<span class="leg-flag">' + flag(leg.g.location) + '</span>' +
            '<span class="leg-city">' + esc(cityOf(leg.g.location)) + '</span>' +
            (now ? '<span class="leg-now">Now</span>' : '') +
          '</span>';
      }).join('') +
    '</div>';

    // Company blocks
    var blocks = groups.map(function (g, i) {
      var end = splitPeriod(g.roles[0].period).end;
      var start = splitPeriod(g.roles[g.roles.length - 1].period).start;
      var span = start + ' — ' + end;
      var now = i === 0; // newest group is current

      var roles = g.roles.map(function (r) {
        return '<div class="role">' +
          '<div class="role-top"><span class="role-name">' + esc(r.role) + '</span>' +
            '<span class="role-period">' + esc(r.period) + '</span></div>' +
          '<ul class="role-points">' + (r.points || []).map(function (pt) {
            return '<li>' + inlineEsc(pt) + '</li>';
          }).join('') + '</ul>' +
        '</div>';
      }).join('');

      return '<div class="company' + (now ? ' company--now' : '') + '" data-co="' + i + '">' +
        '<div class="company-head">' +
          '<div class="company-id">' +
            '<span class="company-name">' + esc(g.org) + '</span>' +
            '<span class="company-loc"><span class="company-flag">' + flag(g.location) + '</span>' + esc(g.location) + '</span>' +
          '</div>' +
          '<span class="company-period">' + esc(span) + '</span>' +
        '</div>' +
        '<div class="roles">' + roles + '</div>' +
      '</div>';
    }).join('');

    return journey + '<div class="companies">' + blocks + '</div>';
  }

  // ---- Competitions as cards -----------------------------------
  function renderCompetitions(comps) {
    var cards = comps.map(function (c) {
      var tag = c.url ? 'a' : 'div';
      var href = c.url ? ' href="' + attr(c.url) + '"' + newTab(c.url) : '';
      return '<' + tag + ' class="comp"' + href + '>' +
        '<div class="comp-top"><span class="comp-medal">' + esc(c.medal || '•') + '</span>' +
          '<span class="comp-rank">' + esc(c.rank) + '</span></div>' +
        '<div class="comp-title">' + esc(c.title) + '</div>' +
        '<div class="comp-desc">' + esc(c.desc) + '</div>' +
        (c.stack ? '<div class="comp-stack">' + esc(c.stack) + '</div>' : '') +
      '</' + tag + '>';
    }).join('');
    return '<div class="comps">' + cards + '</div>';
  }

  function renderCourse(course) {
    if (!course) return '';
    var tag = course.url ? 'a' : 'div';
    var href = course.url ? ' href="' + attr(course.url) + '"' + newTab(course.url) : '';
    return '<' + tag + ' class="course"' + href + '>' +
      '<div class="course-label">' + esc(course.label || 'Course') + '</div>' +
      '<div class="course-title">' + esc(course.title) + (course.url ? ' <span class="course-go">→</span>' : '') + '</div>' +
      '<div class="course-desc">' + esc(course.desc) + '</div>' +
    '</' + tag + '>';
  }

  // ---- Collapsible section wrapper -----------------------------
  function section(id, label, inner, opts) {
    opts = opts || {};
    if (opts.collapsible === false) {
      return '<section id="' + id + '" class="fade"><h2 class="s-head">' + esc(label) + '</h2>' + inner + '</section>';
    }
    return '<section id="' + id + '" class="fade"><details' + (opts.open ? ' open' : '') + '>' +
      '<summary class="s-head">' + esc(label) + '<span class="chev" aria-hidden="true"></span></summary>' +
      '<div class="s-body">' + inner + '</div></details></section>';
  }

  function inlineEsc(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }

  // ---- Behaviours ----------------------------------------------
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

  // Hovering a company highlights its location in the journey strip
  function initCompanyHover() {
    document.querySelectorAll('.company').forEach(function (c) {
      var leg = document.querySelector('.leg[data-co="' + c.getAttribute('data-co') + '"]');
      if (!leg) return;
      var on = function () { leg.classList.add('hot'); c.classList.add('hot'); };
      var off = function () { leg.classList.remove('hot'); c.classList.remove('hot'); };
      c.addEventListener('mouseenter', on);
      c.addEventListener('mouseleave', off);
      leg.addEventListener('mouseenter', on);
      leg.addEventListener('mouseleave', off);
    });
  }
})();
