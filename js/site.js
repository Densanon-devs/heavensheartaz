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
      data.forEach(function (v, k) { payload[k] = v; });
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
      vBox.className = 'grid g2';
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

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
