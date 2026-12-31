/* ==========================================================================
   عطارة كنوز الأرض — حالة الطقس اليوم وتوقعات الأيام القادمة
   (يستخدم Open-Meteo مع بديل تلقائي wttr.in لضمان العمل المستمر)
   ========================================================================== */
(function () {
  var sel = document.getElementById('weatherCitySelect');
  var cityLabel = document.getElementById('weatherCityLabel');
  var statusEl = document.getElementById('weatherStatusText');
  var iconEl = document.getElementById('wcIcon');
  var tempEl = document.getElementById('wcTemp');
  var descEl = document.getElementById('wcDesc');
  var feelsEl = document.getElementById('wcFeels');
  var humEl = document.getElementById('wcHumidity');
  var windEl = document.getElementById('wcWind');
  var adviceEl = document.getElementById('weatherAdviceBox');
  var gridEl = document.getElementById('weatherForecastGrid');
  var gpsBtn = document.getElementById('weatherGpsBtn');

  function wmoInfo(code) {
    code = Number(code);
    if (code === 0 || code === 113) return { icon: '☀️', text: 'صافٍ ومشمس' };
    if (code === 1 || code === 2 || code === 116) return { icon: '🌤️', text: 'غائم جزئياً' };
    if (code === 3 || code === 119 || code === 122) return { icon: '☁️', text: 'غائم' };
    if (code === 45 || code === 48 || code === 143 || code === 248) return { icon: '🌫️', text: 'ضباب خفيف' };
    if ((code >= 51 && code <= 67) || (code >= 176 && code <= 314)) return { icon: '🌧️', text: 'أمطار محتملة' };
    if (code >= 95 || code >= 386) return { icon: '⛈️', text: 'عاصفة رعدية' };
    return { icon: '🌤️', text: 'معتدل' };
  }

  function updateAdvice(temp) {
    if (temp >= 34) {
      adviceEl.innerHTML = '<strong>💡 نصيحة الطقس الحار:</strong> اشرب سوائل باردة كثيراً اليوم — جرّب الكركديه الأسواني أو التمر هندي المثلج من كنوز الأرض!';
    } else if (temp <= 18) {
      adviceEl.innerHTML = '<strong>💡 نصيحة الطقس البارد:</strong> الجو مائل للبرودة — مشروب زنجبيل بالعسل أو حلبة أو كركم دافئ يدفّيك ويرفع مناعتك!';
    } else {
      adviceEl.innerHTML = '<strong>💡 نصيحة اليوم:</strong> الجو معتدل ومناسب للخروج والتسوق — يوم رائع لتحضير مشروبك المفضل!';
    }
  }

  function renderForecast(days) {
    gridEl.innerHTML = days.map(function (d) {
      return (
        '<div class="wf-card">' +
          '<div class="wf-day">' + d.day + '</div>' +
          '<div class="wf-icon">' + d.icon + '</div>' +
          '<div class="wf-temps"><strong>' + d.max + '°</strong> <span>' + d.min + '°</span></div>' +
          '<div class="wf-desc">' + d.desc + '</div>' +
        '</div>'
      );
    }).join('');
  }

  function dayLabel(dateStr, idx) {
    if (idx === 0) return 'اليوم';
    if (idx === 1) return 'غداً';
    try {
      return new Date(dateStr + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'long' });
    } catch (e) { return dateStr; }
  }

  function loadWttr(query, displayName) {
    var url = 'https://wttr.in/' + encodeURIComponent(query) + '?format=j1';
    return fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('wttr'); return r.json(); })
      .then(function (d) {
        var cur = d.current_condition[0];
        var temp = Number(cur.temp_C);
        var info = wmoInfo(cur.weatherCode);
        iconEl.textContent = info.icon;
        tempEl.textContent = temp + '°C';
        descEl.textContent = info.text;
        feelsEl.textContent = cur.FeelsLikeC + '°';
        humEl.textContent = cur.humidity + '%';
        windEl.textContent = cur.windspeedKmph + ' كم/س';
        updateAdvice(temp);
        var days = (d.weather || []).map(function (w, i) {
          var mid = w.hourly && w.hourly[4] ? wmoInfo(w.hourly[4].weatherCode) : info;
          return { day: dayLabel(w.date, i), icon: mid.icon, max: w.maxtempC, min: w.mintempC, desc: mid.text };
        });
        renderForecast(days);
        statusEl.textContent = 'تحديث مباشر الآن • ' + displayName;
      });
  }

  function loadOpenMeteo(lat, lon, displayName) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Africa%2FCairo&forecast_days=7';
    return fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('meteo'); return r.json(); })
      .then(function (d) {
        var cur = d.current;
        var temp = Math.round(cur.temperature_2m);
        var info = wmoInfo(cur.weather_code);
        iconEl.textContent = info.icon;
        tempEl.textContent = temp + '°C';
        descEl.textContent = info.text;
        feelsEl.textContent = Math.round(cur.apparent_temperature) + '°';
        humEl.textContent = Math.round(cur.relative_humidity_2m) + '%';
        windEl.textContent = Math.round(cur.wind_speed_10m) + ' كم/س';
        updateAdvice(temp);
        var days = d.daily.time.map(function (dt, i) {
          var wi = wmoInfo(d.daily.weather_code[i]);
          return { day: dayLabel(dt, i), icon: wi.icon, max: Math.round(d.daily.temperature_2m_max[i]), min: Math.round(d.daily.temperature_2m_min[i]), desc: wi.text };
        });
        renderForecast(days);
        statusEl.textContent = 'تحديث مباشر (7 أيام) • ' + displayName;
      });
  }

  function loadWeather(lat, lon, engName, arName) {
    cityLabel.textContent = '📍 ' + arName;
    statusEl.textContent = 'جارٍ جلب الطقس...';
    loadOpenMeteo(lat, lon, arName)
      .catch(function () { return loadWttr(engName || (lat + ',' + lon), arName); })
      .catch(function () {
        statusEl.textContent = 'تعذر جلب حالة الطقس مؤقتاً — أعد المحاولة بعد قليل.';
      });
  }

  sel.addEventListener('change', function () {
    var p = sel.value.split(',');
    loadWeather(p[0], p[1], p[2], p.slice(3).join(','));
  });

  gpsBtn.addEventListener('click', function () {
    if (!navigator.geolocation) return alert('متصفحك لا يدعم تحديد الموقع.');
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        var lat = pos.coords.latitude.toFixed(4);
        var lon = pos.coords.longitude.toFixed(4);
        loadWeather(lat, lon, lat + ',' + lon, 'موقعك الحالي (GPS)');
      },
      function () { alert('لم يتم السماح بتحديد الموقع — اختر المدينة من القائمة.'); },
      { timeout: 10000 }
    );
  });

  loadWeather('24.9791', '32.8758', 'Edfu', 'إدفو — أسوان');
})();
