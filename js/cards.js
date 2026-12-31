(function () {
  const canvas = document.getElementById('greetingCanvas');
  const ctx = canvas.getContext('2d');
  const themesGrid = document.getElementById('cardThemesGrid');
  const senderInput = document.getElementById('cardSenderName');
  const recipientInput = document.getElementById('cardRecipient');
  const presetSelect = document.getElementById('cardMessagePreset');
  const customMsgInput = document.getElementById('cardCustomMsg');
  const downloadBtn = document.getElementById('downloadCardBtn');
  const shareBtn = document.getElementById('shareCardBtn');

  const THEMES = [
    {
      id: 'newyear2027',
      label: '🎆 العام الجديد 2027',
      title: 'عام جديد سعيد 2027',
      bg1: '#071F16', bg2: '#134B33', bg3: '#04150E',
      accent: '#E8BD5A', accentSoft: '#FBE4A2', text: '#FFFFFF',
      icon: 'stars',
      presets: [
        'تتقدم أسرة عطارة كنوز الأرض بأجمل التهاني بمناسبة العام الميلادي الجديد 2027، سائلين الله أن يكون عام خير وبركة وصحة ورزق وفير عليكم وعلى بيوتكم.',
        'كل عام وأنتم بألف خير بمناسبة العام الجديد 2027، دامت بيوتكم عامرة بالمحبة والسعادة والطمأنينة.',
        'عام جديد مليء بالخير والتوفيق والنجاح، حفظكم الله وأسعد قلوبكم طوال عام 2027.'
      ]
    },
    {
      id: 'ramadan',
      label: '🌙 رمضان كريم',
      title: 'رمضان مبارك',
      bg1: '#0A251B', bg2: '#1A523B', bg3: '#071B13',
      accent: '#E2B44F', accentSoft: '#F9E3A6', text: '#FFFFFF',
      icon: 'crescent',
      presets: [
        'كل عام وأنتم بخير، تقبّل الله صيامكم وقيامكم وأعاد عليكم الشهر بالخير والبركة.',
        'اللهم بلّغنا رمضان لا فاقدين ولا مفقودين، واجعلنا فيه من عتقائك من النار.',
        'أهنئكم بحلول شهر رمضان المبارك، جعله الله شهر رحمة ومغفرة وبركة لبيوتكم.'
      ]
    },
    {
      id: 'friday',
      label: '🕌 جمعة مباركة',
      title: 'جمعة مباركة',
      bg1: '#102C3D', bg2: '#1E546E', bg3: '#0A1E2B',
      accent: '#DFB354', accentSoft: '#F7E4B2', text: '#FFFFFF',
      icon: 'arch',
      presets: [
        'جمعة طيبة معطرة بذكر الله، لا تنسوا سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
        'اللهم في يوم الجمعة ارزقنا راحة البال، وشفاء المرضى، وبركة في الرزق والأهل.',
        'أسأل الله أن يجعل هذه الجمعة فرجاً لكل مهموم وبداية خير لكل قلب.'
      ]
    },
    {
      id: 'morning',
      label: '🌅 صباح الخير',
      title: 'صباح الخير والبركة',
      bg1: '#4A2B11', bg2: '#9E5E24', bg3: '#3A210D',
      accent: '#FFD97D', accentSoft: '#FFF0C2', text: '#FFFFFF',
      icon: 'sun',
      presets: [
        'صباح مشرق بنور الله، مليء بالرضا والتوفيق والرزق الحلال الطيب.',
        'اللهم إنّا نسألك خير هذا اليوم فتحه ونصره ونوره وبركته وهداه.',
        'صباح السعادة والروقان لأطيب الناس، يومكم جميل بإذن الله.'
      ]
    },
    {
      id: 'eid',
      label: '🎉 عيد سعيد',
      title: 'عيد فطر مبارك',
      bg1: '#2E1842', bg2: '#5E3280', bg3: '#1F102E',
      accent: '#F0C75E', accentSoft: '#FDEBB3', text: '#FFFFFF',
      icon: 'stars',
      presets: [
        'تقبّل الله منا ومنكم صالح الأعمال، وكل عام وأنتم وعائلتكم بألف خير وصحة وسعادة.',
        'عيد سعيد مملوء بالبهجة ولمّة الأحباب، أعاده الله عليكم أعواماً عديدة بالخير.',
        'عساكم من عواده، وأفرح الله قلوبكم دوماً بصحبة من تحبون.'
      ]
    },
    {
      id: 'dua',
      label: '🤲 دعاء وبشارة',
      title: 'رسالة طمأنينة',
      bg1: '#153226', bg2: '#234F3C', bg3: '#0C2018',
      accent: '#D8B268', accentSoft: '#F2E0B6', text: '#FFFFFF',
      icon: 'leaf',
      presets: [
        'اللهم يا واسع الفضل افتح لنا أبواب رحمتك ورزقك، واصرف عنا كل سوء.',
        'ما ضاق أمرٌ إلا وكان بعده فرجٌ قريب؛ فاطمئن وتوكّل على الله.',
        'أسأل الله أن يحفظك ويزيدك من واسع فضله وكرمه في الدنيا والآخرة.'
      ]
    },
    {
      id: 'aswan',
      label: '✨ إهداء كنوز الأرض',
      title: 'من القلب إلى القلب',
      bg1: '#2D1A0E', bg2: '#6B3E1E', bg3: '#1B1008',
      accent: '#E5B24C', accentSoft: '#FFE8B0', text: '#FFFDF7',
      icon: 'diamond',
      presets: [
        'إلى أعز الناس وأطيب القلوب، دامت بيوتكم عامرة بالخير والمحبة والبركة.',
        'شكراً لوجودكم الجميل في حياتنا، حفظكم الله دائماً وأدام بيننا الود.',
        'هدية كلام طيب لأشخاص يستحقون كل الخير والجمال.'
      ]
    }
  ];

  let activeTheme = THEMES[0];

  function renderThemeButtons() {
    themesGrid.innerHTML = THEMES.map((t) =>
      `<button type="button" class="card-theme-chip ${t.id === activeTheme.id ? 'active' : ''}" data-tid="${t.id}">${t.label}</button>`
    ).join('');
    themesGrid.querySelectorAll('.card-theme-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTheme = THEMES.find((x) => x.id === btn.dataset.tid) || THEMES[0];
        populatePresets();
        renderThemeButtons();
        drawCard();
      });
    });
  }

  function populatePresets() {
    presetSelect.innerHTML = activeTheme.presets.map((p, i) =>
      `<option value="${i}">${p.slice(0, 48)}...</option>`
    ).join('');
    customMsgInput.value = activeTheme.presets[0];
  }

  function wrapArabicText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(/\s+/);
    let line = '';
    const lines = [];
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + ' ' + words[i] : words[i];
      if (context.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    const totalH = (lines.length - 1) * lineHeight;
    lines.forEach((ln, idx) => {
      context.fillText(ln, x, y - totalH / 2 + idx * lineHeight);
    });
  }

  function drawDecorativeMotif(c, theme) {
    c.save();
    // Subtle geometric circles
    c.strokeStyle = theme.accent;
    c.globalAlpha = 0.08;
    c.lineWidth = 2;
    for (let r = 180; r <= 500; r += 85) {
      c.beginPath();
      c.arc(540, 540, r, 0, Math.PI * 2);
      c.stroke();
    }
    // Twinkling dots
    c.fillStyle = theme.accentSoft;
    const stars = [
      [150, 180, 4], [930, 210, 5], [220, 340, 3], [860, 370, 3],
      [140, 760, 4], [940, 740, 4], [260, 880, 3], [810, 870, 3],
      [420, 150, 2.5], [660, 145, 2.5], [540, 118, 3.5]
    ];
    stars.forEach(([sx, sy, sr]) => {
      c.globalAlpha = 0.55;
      c.beginPath();
      c.arc(sx, sy, sr, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();

    // Top emblem
    c.save();
    c.translate(540, 215);
    c.fillStyle = theme.accent;
    c.strokeStyle = theme.accent;
    c.lineWidth = 4;
    if (theme.icon === 'crescent') {
      c.beginPath();
      c.arc(0, 0, 54, 0, Math.PI * 2);
      c.fill();
      c.globalCompositeOperation = 'destination-out';
      // Draw bg-colored mask circle safely instead of punching hole
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = theme.bg1;
      c.beginPath();
      c.arc(-18, -10, 46, 0, Math.PI * 2);
      c.fill();
      // Small star beside crescent
      c.fillStyle = theme.accentSoft;
      drawFiveStar(c, -46, -12, 13, 6);
    } else if (theme.icon === 'sun') {
      c.beginPath();
      c.arc(0, 0, 36, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        c.beginPath();
        c.moveTo(Math.cos(ang) * 46, Math.sin(ang) * 46);
        c.lineTo(Math.cos(ang) * 60, Math.sin(ang) * 60);
        c.stroke();
      }
    } else if (theme.icon === 'stars') {
      drawFiveStar(c, 0, 0, 42, 18);
      c.fillStyle = theme.accentSoft;
      drawFiveStar(c, -68, 12, 20, 8);
      drawFiveStar(c, 68, 12, 20, 8);
    } else if (theme.icon === 'arch') {
      c.beginPath();
      c.moveTo(-42, 40);
      c.lineTo(-42, -5);
      c.quadraticCurveTo(-42, -48, 0, -58);
      c.quadraticCurveTo(42, -48, 42, -5);
      c.lineTo(42, 40);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(0, -10, 14, 0, Math.PI * 2);
      c.fill();
    } else {
      drawFiveStar(c, 0, 0, 36, 15);
    }
    c.restore();
  }

  function drawFiveStar(c, cx, cy, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / 5;
    c.beginPath();
    c.moveTo(cx, cy - outerR);
    for (let i = 0; i < 5; i++) {
      c.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      c.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    c.closePath();
    c.fill();
  }

  function drawCard() {
    const t = activeTheme;
    const w = canvas.width;
    const h = canvas.height;

    // Rich radial + linear gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, t.bg1);
    grad.addColorStop(0.5, t.bg2);
    grad.addColorStop(1, t.bg3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft glow center
    const glow = ctx.createRadialGradient(540, 480, 60, 540, 480, 560);
    glow.addColorStop(0, 'rgba(255,255,255,0.09)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Outer & inner gold frames
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(58, 58, w - 116, h - 116);
    ctx.globalAlpha = 1;

    // Corner diamonds
    [[42, 42], [w - 42, 42], [42, h - 42], [w - 42, h - 42]].forEach(([cx, cy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = t.accent;
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    });

    drawDecorativeMotif(ctx, t);

    // Title
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = t.accentSoft;
    ctx.font = 'bold 88px Amiri, Tajawal, serif';
    ctx.fillText(t.title, w / 2, 345);

    // Divider line
    ctx.strokeStyle = t.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(310, 412);
    ctx.lineTo(770, 412);
    ctx.stroke();

    // Recipient
    const rec = recipientInput.value.trim();
    let msgY = 560;
    if (rec) {
      ctx.fillStyle = t.accent;
      ctx.font = 'bold 38px Tajawal, sans-serif';
      ctx.fillText(`إلى: ${rec}`, w / 2, 468);
      msgY = 588;
    }

    // Message
    const msg = customMsgInput.value.trim() || t.presets[0];
    ctx.fillStyle = t.text;
    ctx.font = '500 44px Tajawal, sans-serif';
    wrapArabicText(ctx, msg, w / 2, msgY, 820, 68);

    // Sender signature pill
    const sender = senderInput.value.trim();
    if (sender) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      const boxW = Math.min(720, Math.max(360, ctx.measureText(sender).width + 180));
      const bx = (w - boxW) / 2;
      ctx.beginPath();
      ctx.roundRect(bx, 765, boxW, 84, 42);
      ctx.fill();
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = t.accentSoft;
      ctx.font = 'bold 38px Tajawal, sans-serif';
      ctx.fillText(`مع تحيات: ${sender}`, w / 2, 809);
    }

    // Subtle brand watermark footer
    ctx.fillStyle = t.accent;
    ctx.globalAlpha = 0.9;
    ctx.font = 'bold 28px Tajawal, sans-serif';
    ctx.fillText('إهداء من عطارة كنوز الأرض • من أرضنا لطبقك', w / 2, 938);
    ctx.fillStyle = '#FFFFFF';
    ctx.globalAlpha = 0.65;
    ctx.font = '500 22px Tajawal, sans-serif';
    ctx.fillText('king7mada86.github.io/cards.html', w / 2, 976);
    ctx.globalAlpha = 1;
  }

  presetSelect.addEventListener('change', () => {
    const idx = parseInt(presetSelect.value, 10) || 0;
    customMsgInput.value = activeTheme.presets[idx] || activeTheme.presets[0];
    drawCard();
  });
  [senderInput, recipientInput, customMsgInput].forEach((el) => {
    el.addEventListener('input', drawCard);
  });

  downloadBtn.addEventListener('click', () => {
    drawCard();
    const link = document.createElement('a');
    link.download = `konooz-card-${activeTheme.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  shareBtn.addEventListener('click', async () => {
    drawCard();
    const text = `صنعت لك بطاقة تهنئة مميزة باسمك من عطارة كنوز الأرض:\n${location.href}`;
    if (navigator.canShare) {
      try {
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
        const file = new File([blob], `konooz-card-${activeTheme.id}.png`, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: activeTheme.title, text });
          return;
        }
      } catch (e) {}
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  renderThemeButtons();
  populatePresets();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(drawCard);
  }
  drawCard();
})();
