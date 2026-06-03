/* ============================================================
   Tarique Hussain — "Beyond the CV" renderer
   Sidebar reuses content.json (profile); page body comes from
   personal.json. Shared helpers live in common.js (window.PF).
   ============================================================ */
(function () {
  'use strict';
  var esc = PF.esc, attr = PF.attr, newTab = PF.newTab, inlineEsc = PF.inlineEsc, section = PF.section;

  Promise.all([PF.loadJSON('content.json'), PF.loadJSON('personal.json')])
    .then(function (res) { render(res[0], res[1]); })
    .catch(function (e) { PF.errorInto('main', 'Could not load content (' + e.message + ').'); });

  function render(site, data) {
    document.title = site.profile.name + ' — ' + (data.title || 'Beyond the CV');
    PF.renderSidebar(site.profile, { base: 'index.html', active: 'beyond' });
    renderContent(data);
    PF.initFades();
  }

  function renderContent(data) {
    var html = '';

    html += '<p class="kicker fade">' + esc(data.title || 'Beyond the CV') + '</p>';
    if (data.intro) html += '<p class="intro fade">' + esc(data.intro) + '</p>';

    if (data.now && data.now.length) {
      html += section('now', 'Currently',
        '<ul class="awards">' + data.now.map(function (t) { return '<li>' + inlineEsc(t) + '</li>'; }).join('') + '</ul>',
        { open: true });
    }

    if (data.writing && data.writing.length) {
      var posts = data.writing.map(function (w) {
        return '<a class="post" href="' + attr(w.url) + '"' + newTab(w.url) + '>' +
          '<div class="post-meta"><span>' + esc(w.date) + '</span></div>' +
          '<div class="post-title">' + esc(w.title) + '</div>' +
          '<div class="post-desc">' + inlineEsc(w.desc) + '</div>' +
        '</a>';
      }).join('');
      html += section('notes', 'Writing & Notes', posts, { open: true });
    }

    if (data.timeline && data.timeline.length) {
      var items = data.timeline.map(function (t) {
        return '<div class="life-item">' +
          '<div class="life-year">' + esc(t.year) + '</div>' +
          '<div class="life-text">' + inlineEsc(t.text) + '</div>' +
        '</div>';
      }).join('');
      html += section('timeline', 'A Personal Timeline', '<div class="life">' + items + '</div>', { open: true });
    }

    if (data.interests && data.interests.length) {
      html += section('interests', 'Off the Clock',
        '<ul class="awards">' + data.interests.map(function (t) { return '<li>' + inlineEsc(t) + '</li>'; }).join('') + '</ul>',
        { open: false });
    }

    var gallery = (data.photos && data.photos.length)
      ? '<div class="gallery">' + data.photos.map(function (ph) {
          return '<figure><img src="' + attr(ph.src) + '" alt="' + esc(ph.caption || '') + '" loading="lazy" />' +
            (ph.caption ? '<figcaption>' + esc(ph.caption) + '</figcaption>' : '') + '</figure>';
        }).join('') + '</div>'
      : '<p class="gallery-empty">No photos yet — drop images in a <code>photos/</code> folder and list them in <code>personal.json → "photos"</code> as <code>{ "src": "photos/trip.jpg", "caption": "…" }</code>.</p>';
    html += section('photos', 'Photos', gallery, { open: false });

    html += '<p class="back-home fade"><a href="index.html">← Back to the main page</a></p>';
    html += '<footer class="foot">© ' + new Date().getFullYear() + ' Tarique Hussain · Built from Abu Dhabi.</footer>';

    document.getElementById('main').innerHTML = html;
  }
})();
