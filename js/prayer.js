/* ==========================================================================
   عطارة كنوز الأرض — مواقيت الصلاة حسب الموقع الجغرافي + اتجاه القبلة + إمساكية رمضان 1448 هـ
   يستخدم Aladhan API بطريقة الهيئة المصرية العامة للمساحة (method=5)
   ========================================================================== */
(function () {
  var CITY_STORAGE = 'kunuz_prayer_city_v1';
  var DEFAULT = { lat: 24.9791, lon: 32.8758, name: 'إدفو — أسوان' };
  var KAABA = { lat: 21.4225, lon: 39.8262 };
  var ARABIC_DAYS = {
    Sunday: 'الأحد', Monday: 'الاثنين', Tuesday: 'الثلاثاء',
    Wednesday: 'الأربعاء', Thursday: 'الخميس', Friday: 'الجمعة', Saturday: 'السبت'
  };
  var PRAYERS = [
    { key: 'Fajr', label: 'الفجر' },
    { key: 'Sunrise', label: 'الشروق' },
    { key: 'Dhuhr', label: 'الظهر' },
    { key: 'Asr', label: 'العصر' },
    { key: 'Maghrib', label: 'المغرب' },
    { key: 'Isha', label: 'العشاء' }
  ];

  var citySelect = document.getElementById('prayerCitySelect');
  var cityLabel = document.getElementById('prayerCityLabel');
  var dateText = document.getElementById('prayerDateText');
  var gridEl = document.getElementById('prayerTimesGrid');
  var nextNameEl = document.getElementById('nextPrayerName');
  var nextCdEl = document.getElementById('nextPrayerCountdown');
  var nextAtEl = document.getElementById('nextPrayerAt');
  var qiblaAngleEl = document.getElementById('qiblaAngleText');
  var qiblaDirEl = document.getElementById('qiblaDirText');
  var ramadanTitleEl = document.getElementById('ramadanCountdownTitle');
  var ramadanSubEl = document.getElementById('ramadanCountdownSub');
  var imsSubEl = document.getElementById('imsakiyahCitySub');
  var imsBodyEl = document.getElementById('imsakiyahBody');
  var locateBtn = document.getElementById('locateGpsBtn');
  var printBtn = document.getElementById('printImsakiyahBtn');

  var currentTimings = null;
  var countdownTimer = null;

  function cleanTime(t) {
    return String(t || '').replace(/\s*\(.*?\)/g, '').trim();
  }

  function to12h(hhmm) {
    var parts = cleanTime(hhmm).split(':');
    if (parts.length < 2) return hhmm;
    var h = parseInt(parts[0], 10);
    var m = parts[1];
    var suffix = h >= 12 ? 'م' : 'ص';
    var h12 = h % 12 || 12;
    return h12 + ':' + m + ' ' + suffix;
  }

  function parseToTodayDate(hhmm) {
    var parts = cleanTime(hhmm).split(':');
    var d = new Date();
    d.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
    return d;
  }

  function calcQibla(lat, lon) {
    var toRad = Math.PI / 180;
    var toDeg = 180 / Math.PI;
    var phi1 = lat * toRad;
    var phi2 = KAABA.lat * toRad;
    var dLon = (KAABA.lon - lon) * toRad;
    var y = Math.sin(dLon);
    var x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLon);
    var brng = (Math.atan2(y, x) * toDeg + 360) % 360;
    var dir = 'الشمال';
    if (brng >= 22.5 && brng < 67.5) dir = 'الشمال الشرقي';
    else if (brng >= 67.5 && brng < 112.5) dir = 'الشرق';
    else if (brng >= 112.5 && brng < 157.5) dir = 'الجنوب الشرقي';
    else if (brng >= 157.5 && brng < 202.5) dir = 'الجنوب';
    else if (brng >= 202.5 && brng < 247.5) dir = 'الجنوب الغربي';
    else if (brng >= 247.5 && brng < 292.5) dir = 'الغرب';
    else if (brng >= 292.5 && brng < 337.5) dir = 'الشمال الغربي';
    return { angle: Math.round(brng), dir: dir };
  }

  function updateRamadanCountdown() {
    var start = new Date('2027-02-08T00:00:00+02:00');
    var end = new Date('2027-03-09T23:59:59+02:00');
    var now = new Date();
    if (now < start) {
      var days = Math.ceil((start - now) / 86400000);
      ramadanTitleEl.textContent = 'متبقٍ ' + days + ' يوماً';
      ramadanSubEl.textContent = 'يبدأ فلكياً 8 فبراير 2027 (وفق إعلان دار الإفتاء المصرية)';
    } else if (now <= end) {
      var ramDay = Math.floor((now - start) / 86400000) + 1;
      ramadanTitleEl.textContent = 'رمضان كريم! اليوم ' + ramDay;
      ramadanSubEl.textContent = currentTimings ? ('موعد الإفطار اليوم (المغرب): ' + to12h(currentTimings.Maghrib)) : 'تقبل الله منا ومنكم';
    } else {
      ramadanTitleEl.textContent = 'إمساكية 1448 هـ';
      ramadanSubEl.textContent = 'تُحدّث تلقائياً للموسم القادم بإذن الله';
    }
  }

  function renderCountdown() {
    if (!currentTimings) return;
    var now = new Date();
    var next = null;
    for (var i = 0; i < PRAYERS.length; i++) {
      var p = PRAYERS[i];
      if (p.key === 'Sunrise') continue;
      var dt = parseToTodayDate(currentTimings[p.key]);
      if (dt > now) {
        next = { key: p.key, label: p.label, time: cleanTime(currentTimings[p.key]), date: dt };
        break;
      }
    }
    if (!next) {
      var tomorrowFajr = parseToTodayDate(currentTimings.Fajr);
      tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
      next = { key: 'Fajr', label: 'الفجر (غداً)', time: cleanTime(currentTimings.Fajr), date: tomorrowFajr };
    }
    var diff = Math.max(0, Math.floor((next.date - now) / 1000));
    var hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    var mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    var ss = String(diff % 60).padStart(2, '0');
    nextNameEl.textContent = next.label;
    nextCdEl.textContent = hh + ':' + mm + ':' + ss;
    nextAtEl.textContent = 'الأذان الساعة ' + to12h(next.time);

    gridEl.querySelectorAll('.prayer-tile').forEach(function (tile) {
      tile.classList.toggle('is-next', tile.getAttribute('data-prayer') === next.key);
    });
  }

  function saveLoc(loc) {
    try { localStorage.setItem(CITY_STORAGE, JSON.stringify(loc)); } catch (e) {}
  }

  function loadLoc() {
    try {
      var raw = localStorage.getItem(CITY_STORAGE);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj.lat === 'number' && typeof obj.lon === 'number') return obj;
      }
    } catch (e) {}
    return DEFAULT;
  }

  function loadAll(loc) {
    saveLoc(loc);
    cityLabel.textContent = '📍 ' + loc.name;
    imsSubEl.textContent = 'حسب توقيت ' + loc.name + ' (الهيئة المصرية العامة للمساحة)';
    var q = calcQibla(loc.lat, loc.lon);
    qiblaAngleEl.textContent = q.angle + '°';
    qiblaDirEl.textContent = 'باتجاه ' + q.dir + ' من الشمال نحو الكعبة المشرفة';

    // 1. Today timings
    var urlToday = 'https://api.aladhan.com/v1/timings?latitude=' + loc.lat + '&longitude=' + loc.lon + '&method=5';
    fetch(urlToday)
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || res.code !== 200) throw new Error('bad');
        var data = res.data;
        currentTimings = data.timings;
        var h = data.date.hijri;
        var g = data.date.gregorian;
        var dayAr = ARABIC_DAYS[g.weekday.en] || '';
        dateText.textContent = dayAr + ' • ' + h.day + ' ' + h.month.ar + ' ' + h.year + ' هـ  |  ' + g.day + '/' + g.month.number + '/' + g.year + ' م';
        gridEl.innerHTML = PRAYERS.map(function (p) {
          return (
            '<div class="prayer-tile" data-prayer="' + p.key + '">' +
              '<span>' + p.label + '</span>' +
              '<strong>' + to12h(data.timings[p.key]) + '</strong>' +
            '</div>'
          );
        }).join('');
        clearInterval(countdownTimer);
        renderCountdown();
        updateRamadanCountdown();
        countdownTimer = setInterval(renderCountdown, 1000);
      })
      .catch(function () {
        dateText.textContent = 'تعذر جلب مواقيت الصلاة مؤقتاً — تأكد من الاتصال بالإنترنت وأعد المحاولة.';
      });

    // 2. Ramadan 1448 Imsakiyah
    imsBodyEl.innerHTML = '<tr><td colspan="10" style="padding:1.2rem;">جارٍ تحميل إمساكية رمضان 1448 هـ...</td></tr>';
    var urlRam = 'https://api.aladhan.com/v1/hijriCalendar/1448/9?latitude=' + loc.lat + '&longitude=' + loc.lon + '&method=5';
    fetch(urlRam)
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || res.code !== 200 || !Array.isArray(res.data)) throw new Error('bad');
        var todayG = new Date();
        var todayKey = String(todayG.getDate()).padStart(2, '0') + '-' + String(todayG.getMonth() + 1).padStart(2, '0') + '-' + todayG.getFullYear();
        imsBodyEl.innerHTML = res.data.map(function (d) {
          var t = d.timings;
          var g = d.date.gregorian;
          var h = d.date.hijri;
          var isToday = g.date === todayKey;
          var dayName = ARABIC_DAYS[g.weekday.en] || g.weekday.en;
          return (
            '<tr class="' + (isToday ? 'is-today' : '') + '">' +
              '<td>' + dayName + '</td>' +
              '<td><strong>' + h.day + ' رمضان</strong></td>' +
              '<td>' + g.day + '/' + g.month.number + '</td>' +
              '<td>' + to12h(t.Imsak) + '</td>' +
              '<td><strong>' + to12h(t.Fajr) + '</strong></td>' +
              '<td>' + to12h(t.Sunrise) + '</td>' +
              '<td>' + to12h(t.Dhuhr) + '</td>' +
              '<td>' + to12h(t.Asr) + '</td>' +
              '<td class="iftar-cell"><strong>' + to12h(t.Maghrib) + '</strong></td>' +
              '<td>' + to12h(t.Isha) + '</td>' +
            '</tr>'
          );
        }).join('');
      })
      .catch(function () {
        imsBodyEl.innerHTML = '<tr><td colspan="10" style="padding:1.2rem;">تعذر تحميل الإمساكية حالياً — أعد المحاولة بعد قليل.</td></tr>';
      });
  }

  if (citySelect) {
    citySelect.addEventListener('change', function () {
      var parts = citySelect.value.split(',');
      loadAll({ lat: parseFloat(parts[0]), lon: parseFloat(parts[1]), name: parts.slice(2).join(',') });
    });
  }

  if (locateBtn) {
    locateBtn.addEventListener('click', function () {
      if (!navigator.geolocation) {
        alert('متصفحك لا يدعم تحديد الموقع تلقائياً — يمكنك اختيار محافظتك من القائمة.');
        return;
      }
      var orig = locateBtn.textContent;
      locateBtn.textContent = 'جارٍ تحديد موقعك...';
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          locateBtn.textContent = orig;
          loadAll({
            lat: Number(pos.coords.latitude.toFixed(4)),
            lon: Number(pos.coords.longitude.toFixed(4)),
            name: 'موقعك الحالي (GPS)'
          });
        },
        function () {
          locateBtn.textContent = orig;
          alert('لم يتم السماح بتحديد الموقع — اختر محافظتك يدوياً من القائمة.');
        },
        { enableHighAccuracy: false, timeout: 10000 }
      );
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', function () { window.print(); });
  }

  var initial = loadLoc();
  if (citySelect) {
    for (var i = 0; i < citySelect.options.length; i++) {
      if (citySelect.options[i].value.indexOf(initial.name) !== -1) {
        citySelect.selectedIndex = i;
        break;
      }
    }
  }
  updateRamadanCountdown();
  loadAll(initial);
})();
