(function () {
  var STORAGE_KEY = 'allen-book-theme';
  var VALID_THEMES = ['acid', 'mesh', 'wabi'];

  function getSavedTheme() {
    try {
      var t = localStorage.getItem(STORAGE_KEY);
      return VALID_THEMES.indexOf(t) !== -1 ? t : 'acid';
    } catch (e) {
      return 'acid';
    }
  }

  function injectFonts() {
    if (document.getElementById('ab-google-fonts')) return;
    var link = document.createElement('link');
    link.id = 'ab-google-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500;700&family=Noto+Serif+SC:wght@400;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=Syne:wght@700;800&display=swap';
    document.head.appendChild(link);
  }

  var activeTheme = getSavedTheme();
  document.documentElement.setAttribute('data-book-theme', activeTheme);
  injectFonts();

  function applyTheme(theme) {
    if (VALID_THEMES.indexOf(theme) === -1) theme = 'acid';
    activeTheme = theme;
    document.documentElement.setAttribute('data-book-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}

    var pills = document.querySelectorAll('.ab-theme-pill');
    pills.forEach(function (pill) {
      pill.classList.toggle('is-active', pill.getAttribute('data-target') === theme);
    });
  }

  function mountSwitcher() {
    var rightButtons = document.querySelector('.menu-bar .right-buttons');
    if (!rightButtons || document.getElementById('ab-theme-pills')) return;

    var container = document.createElement('div');
    container.id = 'ab-theme-pills';
    container.className = 'ab-theme-pills';
    container.setAttribute('role', 'group');
    container.setAttribute('aria-label', '切换阅读主题');

    var defs = [
      { id: 'acid', label: '01 酸性金属', dot: '#D4FF00' },
      { id: 'mesh', label: '02 弥散光影', dot: 'linear-gradient(135deg, #6D28D9, #FF4D8D, #38BDF8)' },
      { id: 'wabi', label: '03 东方侘寂', dot: '#9E5A3C' }
    ];

    defs.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ab-theme-pill' + (d.id === activeTheme ? ' is-active' : '');
      btn.setAttribute('data-target', d.id);
      btn.title = d.label;

      var dot = document.createElement('span');
      dot.className = 'ab-dot';
      dot.style.background = d.dot;

      var text = document.createElement('span');
      text.className = 'ab-label';
      text.textContent = d.label;

      btn.appendChild(dot);
      btn.appendChild(text);
      btn.addEventListener('click', function () {
        applyTheme(d.id);
      });
      container.appendChild(btn);
    });

    rightButtons.insertBefore(container, rightButtons.firstChild);
    mountDownloadButton(rightButtons, container);
  }

  function mountDownloadButton(rightButtons, beforeNode) {
    if (document.getElementById('ab-download-md-btn')) return;
    var root = typeof path_to_root !== 'undefined' ? path_to_root : '';

    var link = document.createElement('a');
    link.id = 'ab-download-md-btn';
    link.className = 'ab-download-md-btn';
    link.href = root + 'downloads.html';
    link.title = '前往下载中心（整书打包与分册 MD 下载）';
    link.innerHTML =
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>' +
      '<polyline points="7 10 12 15 17 10"></polyline>' +
      '<line x1="12" y1="15" x2="12" y2="3"></line>' +
      '</svg>' +
      '<span class="ab-label">下载中心</span>';

    rightButtons.insertBefore(link, beforeNode.nextSibling);
  }

  function hydrateMarkdownDownloadLinks() {
    var links = document.querySelectorAll('a[data-md-href]');
    links.forEach(function (el) {
      var target = el.getAttribute('data-md-href');
      if (target) el.setAttribute('href', target);
    });
  }

  function initAmbientLayers() {
    if (!document.getElementById('ab-paper-grain')) {
      var grain = document.createElement('div');
      grain.id = 'ab-paper-grain';
      grain.setAttribute('aria-hidden', 'true');
      document.body.appendChild(grain);
    }

    if (document.getElementById('ab-ambient-canvas')) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'ab-ambient-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    var ctx = canvas.getContext('2d');
    var pointer = { x: -999, y: -999 };
    var nodes = [];
    var t = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      nodes = [];
      var spacing = window.innerWidth < 640 ? 52 : 60;
      for (var y = spacing / 2; y < canvas.height; y += spacing) {
        for (var x = spacing / 2; x < canvas.width; x += spacing) {
          nodes.push({ x: x, y: y, angle: 0, glow: 0 });
        }
      }
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    });
    resize();

    function drawAcid() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var radiusSq = 200 * 200;
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var dx = pointer.x - n.x;
        var dy = pointer.y - n.y;
        var distSq = dx * dx + dy * dy;

        if (distSq < radiusSq) {
          var targetAngle = Math.atan2(dy, dx);
          var diff = targetAngle - n.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          n.angle += diff * 0.35;
          var intensity = 1 - Math.sqrt(distSq) / 200;
          n.glow += (intensity - n.glow) * 0.3;
        } else {
          n.angle += (0 - n.angle) * 0.14;
          n.glow += (0 - n.glow) * 0.14;
        }

        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.rotate(n.angle);
        if (n.glow > 0.04) {
          ctx.strokeStyle = 'rgba(212, 255, 0, ' + (0.14 + n.glow * 0.52) + ')';
          ctx.lineWidth = 1 + n.glow * 0.8;
          var len = 5 + n.glow * 5;
          ctx.beginPath();
          ctx.moveTo(-len, 0);
          ctx.lineTo(len, 0);
          ctx.moveTo(0, -3);
          ctx.lineTo(0, 3);
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-3, 0);
          ctx.lineTo(3, 0);
          ctx.moveTo(0, -3);
          ctx.lineTo(0, 3);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    function drawMesh() {
      var w = canvas.width;
      var h = canvas.height;
      t += 0.006;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#0F0C29';
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'screen';
      var orbs = [
        { x: w * (0.24 + 0.14 * Math.sin(t)), y: h * (0.28 + 0.12 * Math.cos(t * 0.8)), r: Math.max(w, h) * 0.38, c: '#6D28D9' },
        { x: w * (0.76 + 0.12 * Math.cos(t * 0.9)), y: h * (0.3 + 0.14 * Math.sin(t * 1.1)), r: Math.max(w, h) * 0.34, c: '#FF4D8D' },
        { x: w * (0.52 + 0.16 * Math.sin(t * 0.7 + 2)), y: h * (0.76 + 0.1 * Math.cos(t)), r: Math.max(w, h) * 0.4, c: '#38BDF8' }
      ];

      orbs.forEach(function (o) {
        var g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, o.c + '44');
        g.addColorStop(0.55, o.c + '14');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function loop() {
      if (activeTheme === 'acid') {
        drawAcid();
      } else if (activeTheme === 'mesh') {
        drawMesh();
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      requestAnimationFrame(loop);
    }

    loop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      mountSwitcher();
      hydrateMarkdownDownloadLinks();
      initAmbientLayers();
    });
  } else {
    mountSwitcher();
    hydrateMarkdownDownloadLinks();
    initAmbientLayers();
  }
})();
