/* Heaven's Heart site script: mobile menu, forms, events and videos. */
(function () {
  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Forms: send through FormSubmit and report the real result.
  // Success is shown only when FormSubmit answers success:true.
  var FORM_ENDPOINT = 'https://formsubmit.co/ajax/Heavensheart4ever@yahoo.com';
  document.querySelectorAll('form[data-hh-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var submit = form.querySelector('[type=submit]');
      var data = new FormData(form);
      if (data.get('_honey')) return; // bot
      var payload = {};
      data.forEach(function (v, k) { payload[k] = k in payload ? payload[k] + ', ' + v : v; });
      submit.disabled = true;
      var label = submit.textContent;
      submit.textContent = 'Sending...';
      status.className = 'form-status';
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (res) {
          if (res && (res.success === true || res.success === 'true')) {
            form.reset();
            status.textContent = form.getAttribute('data-ok') || 'Thank you! Your message was sent.';
            status.className = 'form-status ok';
          } else {
            throw new Error((res && res.message) || 'not sent');
          }
        })
        .catch(function () {
          status.innerHTML = 'Sorry, your message did not go through. Please call Tracy at ' +
            '<a href="tel:+15092163239">509-216-3239</a> or email ' +
            '<a href="mailto:Heavensheart4ever@yahoo.com">Heavensheart4ever@yahoo.com</a>.';
          status.className = 'form-status err';
        })
        .finally(function () { submit.disabled = false; submit.textContent = label; });
    });
  });

  // Events list (js/content.js -> HH_EVENTS)
  var evBox = document.getElementById('events-list');
  if (evBox) {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var events = (window.HH_EVENTS || []).filter(function (ev) {
      return new Date(ev.date + 'T23:59:59') >= today;
    }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (events.length) {
      var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      evBox.innerHTML = '';
      events.forEach(function (ev) {
        var d = new Date(ev.date + 'T12:00:00');
        var el = document.createElement('article');
        el.className = 'event';
        el.innerHTML = '<div class="date"><div class="m">' + months[d.getMonth()] + '</div><div class="d">' +
          d.getDate() + '</div></div><div><h3></h3><p class="meta"></p><p class="desc"></p></div>';
        el.querySelector('h3').textContent = ev.title;
        el.querySelector('.meta').textContent = [ev.time, ev.location].filter(Boolean).join(' · ');
        el.querySelector('.desc').textContent = ev.description || '';
        evBox.appendChild(el);
      });
    }
  }

  // Videos (js/content.js -> HH_VIDEOS, YouTube video ids)
  var vBox = document.getElementById('video-list');
  if (vBox) {
    var vids = window.HH_VIDEOS || [];
    if (vids.length) {
      vBox.innerHTML = '';
      vBox.className = vids.length > 1 ? 'grid g2' : 'narrow';
      vids.forEach(function (v) {
        var wrap = document.createElement('div');
        wrap.innerHTML = '<div class="video"><iframe loading="lazy" allowfullscreen ' +
          'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" ' +
          'src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.id) + '"></iframe></div><h3 style="margin-top:12px"></h3>';
        wrap.querySelector('iframe').title = v.title;
        wrap.querySelector('h3').textContent = v.title;
        vBox.appendChild(wrap);
      });
    }
  }

  // Home page: newest video (first in HH_VIDEOS); the section stays hidden with none
  var latest = document.getElementById('latest-video');
  var lv = (window.HH_VIDEOS || [])[0];
  if (latest && lv) {
    latest.querySelector('.video').innerHTML = '<iframe loading="lazy" allowfullscreen ' +
      'allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" ' +
      'src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(lv.id) + '"></iframe>';
    latest.querySelector('iframe').title = lv.title;
    latest.querySelector('.vt').textContent = lv.title;
    latest.hidden = false;
  }

  // Giving form -> DensaGive -> Stripe Checkout
  var giveForm = document.getElementById('give-form');
  var giveApi = (window.HH_GIVE_API || '').replace(/\/$/, '');
  if (giveForm && giveApi) {
    document.getElementById('giving-off').hidden = true;
    giveForm.hidden = false;
    var other = document.getElementById('give-other');
    var presets = giveForm.querySelectorAll('input[name=preset]');
    other.addEventListener('input', function () {
      if (other.value) presets.forEach(function (p) { p.checked = false; });
    });
    presets.forEach(function (p) { p.addEventListener('change', function () { other.value = ''; }); });

    fetch(giveApi + '/api/config').then(function (r) { return r.json(); }).then(function (cfg) {
      var list = (cfg && cfg.funds) || [];
      if (list.length > 1) {
        var sel = document.getElementById('give-fund');
        list.forEach(function (f) { var o = document.createElement('option'); o.textContent = f; sel.appendChild(o); });
        document.getElementById('give-fund-wrap').hidden = false;
      }
    }).catch(function () {});

    giveForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = giveForm.querySelector('.form-status');
      var btn = giveForm.querySelector('[type=submit]');
      var picked = giveForm.querySelector('input[name=preset]:checked');
      var raw = other.value ? other.value.replace(/[$,\s]/g, '') : (picked ? picked.value : '');
      var amount = Number(raw);
      status.className = 'form-status';
      if (!raw || !isFinite(amount) || amount < 1) {
        status.textContent = 'Please choose or enter an amount of at least $1.';
        status.className = 'form-status err';
        return;
      }
      var fundWrap = document.getElementById('give-fund-wrap');
      var body = {
        amount: amount,
        frequency: giveForm.querySelector('input[name=frequency]:checked').value,
        fund: fundWrap.hidden ? undefined : document.getElementById('give-fund').value
      };
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'Opening secure payment...';
      fetch(giveApi + '/api/give', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && res.url && /^https:\/\/checkout\.stripe\.com\//.test(res.url)) {
          window.location.href = res.url;
          return;
        }
        throw new Error((res && res.error) || 'failed');
      }).catch(function (err) {
        var msg = err && err.message && err.message !== 'failed' && err.message.indexOf('fetch') === -1 ? err.message : 'Online giving is unavailable right now.';
        status.innerHTML = '';
        status.appendChild(document.createTextNode(msg + ' Please try again, or call Tracy at 509-216-3239.'));
        status.className = 'form-status err';
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// Next date for "2nd & 4th Sunday" style schedules (data-nth-sundays="2,4")
(function () {
  var els = document.querySelectorAll('[data-nth-sundays]');
  if (!els.length) return;
  var today = new Date(); today.setHours(0, 0, 0, 0);
  els.forEach(function (el) {
    var nths = el.getAttribute('data-nth-sundays').split(',').map(Number);
    // data-skip="YYYY-MM-DD,..." lists cancelled dates
    var skip = (el.getAttribute('data-skip') || '').split(',').filter(Boolean);
    var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
    for (var k = 0; k < 3; k++) {
      var y = today.getFullYear(), mo = today.getMonth() + k;
      var first = new Date(y, mo, 1);
      var firstSun = 1 + (7 - first.getDay()) % 7;
      var hits = nths.map(function (n) { return new Date(y, mo, firstSun + 7 * (n - 1)); })
        .filter(function (d) { return d >= today && skip.indexOf(iso(d)) < 0; });
      if (hits.length) {
        el.textContent = 'Next: ' + hits[0].toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        return;
      }
    }
  });
})();
