/* ============================================================
   Tarique Hussain — home page renderer
   Reads content.json and builds the page. Edit content.json to
   change anything — no need to touch HTML. Shared helpers live
   in common.js (window.PF).
   ============================================================ */
(function () {
  'use strict';
  var esc = PF.esc, attr = PF.attr, newTab = PF.newTab, inlineEsc = PF.inlineEsc, section = PF.section;

  PF.loadJSON('content.json')
    .then(render)
    .catch(function (e) { PF.errorInto('main', 'Could not load content.json (' + e.message + ').'); });

  function render(data) {
    document.title = data.profile.name + ' — ' + (data.profile.role || 'Portfolio');
    PF.renderSidebar(data.profile, { base: '', active: 'home' });
    renderContent(data);
    PF.initFades();
    PF.initActiveNav();
  }

  // ---- Location / company helpers ------------------------------
  function flag(loc) {
    if (/UAE|Emirates|Abu Dhabi|Dubai/i.test(loc)) return '🇦🇪';
    if (/India/i.test(loc)) return '🇮🇳';
    return '📍';
  }
  function splitPeriod(p) {
    var parts = String(p || '').split(/[—–]/);
    return { start: (parts[0] || '').trim(), end: (parts[1] || '').trim() };
  }
  function groupByCompany(experience) {
    var groups = [];
    experience.forEach(function (j) {
      var g = groups[groups.length - 1];
      if (g && g.org === j.org) { g.roles.push(j); }
      else { groups.push({ org: j.org, location: j.location, roles: [j] }); }
    });
    return groups;
  }

  // ---- Sections ------------------------------------------------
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
      (p.socials || []).filter(function (s) { return !/^mailto:/.test(s.url); })
        .map(function (s) { return '<a href="' + attr(s.url) + '"' + newTab(s.url) + '>' + esc(s.label) + '</a>'; }).join('') +
      '</div>';
    html += section('contact', 'Contact', contact, { collapsible: false });

    html += '<footer class="foot">© ' + new Date().getFullYear() + ' ' + esc(p.name) + ' · Built from Abu Dhabi.</footer>';

    document.getElementById('main').innerHTML = html;
  }

  // Experience grouped by company, each with a role timeline
  function renderExperience(experience) {
    var groups = groupByCompany(experience);
    return '<div class="companies">' + groups.map(function (g, i) {
      var end = splitPeriod(g.roles[0].period).end;
      var start = splitPeriod(g.roles[g.roles.length - 1].period).start;
      var now = i === 0;

      var roles = g.roles.map(function (r) {
        return '<div class="role">' +
          '<div class="role-top"><span class="role-name">' + esc(r.role) + '</span>' +
            '<span class="role-period">' + esc(r.period) + '</span></div>' +
          '<ul class="role-points">' + (r.points || []).map(function (pt) {
            return '<li>' + inlineEsc(pt) + '</li>';
          }).join('') + '</ul>' +
        '</div>';
      }).join('');

      return '<div class="company' + (now ? ' company--now' : '') + '">' +
        '<div class="company-head">' +
          '<div class="company-id">' +
            '<span class="company-name">' + esc(g.org) + '</span>' +
            '<span class="company-loc"><span class="company-flag">' + flag(g.location) + '</span>' + esc(g.location) + '</span>' +
          '</div>' +
          '<span class="company-period">' + esc(start + ' — ' + end) + '</span>' +
        '</div>' +
        '<div class="roles">' + roles + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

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
})();
