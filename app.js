(function(){
  var root = document.documentElement;
  root.classList.add('js');
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var titleFi = document.title, descMeta = document.querySelector('meta[name="description"]');
  var descFi = descMeta ? descMeta.getAttribute('content') : '';
  function setLang(l){
    root.setAttribute('data-lang', l); root.lang = l;
    document.querySelectorAll('[data-set-lang]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.setLang === l ? 'true' : 'false'); });
    try{ localStorage.setItem('gc-lang', l); }catch(e){}
    var en = l === 'en';
    document.title = en ? 'Gold Cafe East Helsinki – Middle Eastern food & terrace' : titleFi;
    if (descMeta) descMeta.setAttribute('content', en ? 'Gold Cafe in Itäkeskus: shawarma, falafel, lamb shank, mandi and kufta kebab €6–25. Terrace and live music at weekends. Open Mon–Fri 10:00–01:00, Sat–Sun 10:00–03:00, Visbynkuja 2, Helsinki.' : descFi);
    document.querySelectorAll('[data-ph-en]').forEach(function(e){
      if (!e.dataset.phFi) e.dataset.phFi = e.getAttribute('placeholder');
      e.setAttribute('placeholder', en ? e.dataset.phEn : e.dataset.phFi);
    });
    document.querySelectorAll('[data-aria-en]').forEach(function(e){
      if (!e.dataset.ariaFi) e.dataset.ariaFi = e.getAttribute('aria-label');
      e.setAttribute('aria-label', en ? e.dataset.ariaEn : e.dataset.ariaFi);
    });
    document.querySelectorAll('a[href^="tietosuoja.html"]').forEach(function(a){ a.setAttribute('href', en ? 'tietosuoja.html#en' : 'tietosuoja.html'); });
    document.dispatchEvent(new Event('gc-lang'));
    updateStatus();
    setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  }
  var saved = null; try{ saved = localStorage.getItem('gc-lang'); }catch(e){}
  var initial = saved || ((navigator.language || 'fi').toLowerCase().indexOf('fi') === 0 ? 'fi' : 'en');
  document.querySelectorAll('[data-set-lang]').forEach(function(b){ b.addEventListener('click', function(){ setLang(b.dataset.setLang); }); });

  var tb = document.getElementById('theme-btn'), tmeta = document.querySelector('meta[name="theme-color"]');
  function setTheme(t, save){
    if (t === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
    if (tb){
      tb.setAttribute('aria-pressed', t === 'light' ? 'true' : 'false');
      tb.title = t === 'light' ? (root.lang === 'fi' ? 'Vaihda tummaan teemaan' : 'Switch to dark theme') : (root.lang === 'fi' ? 'Vaihda vaaleaan teemaan' : 'Switch to light theme');
    }
    if (tmeta) tmeta.content = t === 'light' ? '#faf6ee' : '#14100c';
    if (save){ try{ localStorage.setItem('gc-theme', t); }catch(e){} }
    document.dispatchEvent(new Event('gc-theme'));
  }
  if (tb) tb.addEventListener('click', function(){ setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true); });

  // Opening hours are hard-coded here too; see the checklist comment in index.html <head>.
  function updateStatus(){
    var el = document.getElementById('status'), txt = document.getElementById('status-text');
    var parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Helsinki', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false}).formatToParts(new Date());
    var get = function(t){ return parts.find(function(p){ return p.type === t; }).value; };
    var day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(get('weekday'));
    var mins = (+get('hour') % 24) * 60 + (+get('minute'));
    var closesAfterMidnight = function(d){ return (d === 6 || d === 0) ? 180 : 60; };
    var open, left, until;
    if (mins >= 600){ open = true; until = closesAfterMidnight(day); left = 24*60 + until - mins; }
    else if (mins < closesAfterMidnight((day + 6) % 7)){ open = true; until = closesAfterMidnight((day + 6) % 7); left = until - mins; }
    else { open = false; }
    var fi = root.getAttribute('data-lang') === 'fi', msg;
    if (open){
      var hh = '0' + (until / 60);
      msg = left <= 60 ? (fi ? 'Auki vielä ' + left + ' min' : 'Open for ' + left + ' more min')
                       : (fi ? 'Nyt auki · klo ' + hh + '.00 asti' : 'Open now · until ' + hh + ':00');
    } else {
      msg = fi ? 'Suljettu · avataan klo 10.00' : 'Closed · opens at 10:00';
    }
    el.classList.toggle('closed', !open); txt.textContent = msg;
  }
  setLang(initial);
  setInterval(updateStatus, 60000);

  var header = document.querySelector('header');
  function onScroll(){ header.classList.toggle('solid', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, {passive:true});

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }); }, {rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(i){ io.observe(i); });
  } else { items.forEach(function(i){ i.classList.add('in'); }); }

  var scrolling = false, scrollTimer = 0;
  window.addEventListener('scroll', function(){
    scrolling = true; clearTimeout(scrollTimer);
    scrollTimer = setTimeout(function(){ scrolling = false; }, 140);
  }, {passive:true});
  function GoldField(section){
    var canvas = section.querySelector('canvas.fx'), ctx = canvas.getContext('2d');
    var isHero = section.classList.contains('hero');
    var w = 0, h = 0, dpr = 1, grain = null, dust = [], t = Math.random()*2000, raf = 0, visible = false, narrow = false;
    var P = {x:-9999, y:-9999, tx:-9999, ty:-9999, s:0, ts:0};
    var R1 = {n:30, y:.64, slope:-.36, a1:.10, f1:.0030, s1:.0050, a2:.045, f2:.0068, s2:.0036, f3:.0021, s3:.0042, gap:7, ph:0,   lw:1.2, alpha:.85};
    var R2 = {n:22, y:.34, slope:-.18, a1:.07, f1:.0024, s1:.0038, a2:.03,  f2:.0055, s2:.0029, f3:.0026, s3:.0031, gap:5.5, ph:2.1, lw:1, alpha:.45};
    var GLOW_POS = [[.78,.30,.55],[.28,.78,.6],[.96,.88,.5],[.55,.08,.45]];
    var THEMES = {
      dark: {bg:['#16110c','#0c0907'], glows:['rgba(150,32,62,.32)','rgba(190,120,40,.18)','rgba(90,30,100,.24)','rgba(217,171,74,.10)'],
             blend:'lighter', thread:['240,201,107','255,228,165'], threadMul:1, pointer:'240,190,100', pointerA:.13, dust:'247,210,130',
             calm:'14,10,8', calmMul:1, vignette:'rgba(0,0,0,.45)'},
      light:{bg:['#fcf8f0','#f0e4cf'], glows:['rgba(214,110,135,.24)','rgba(236,168,64,.30)','rgba(168,128,196,.20)','rgba(217,171,74,.26)'],
             blend:'source-over', thread:['190,130,30','150,96,16'], threadMul:1.05, pointer:'232,168,72', pointerA:.20, dust:'176,124,36',
             calm:'252,248,240', calmMul:.85, vignette:'rgba(140,96,40,.10)'}
    };
    var T = THEMES.dark;
    function makeGrain(){
      var g = document.createElement('canvas'); g.width = g.height = 160;
      var gx = g.getContext('2d'), img = gx.createImageData(160, 160);
      for (var i = 0; i < img.data.length; i += 4){ var v = Math.random()*255; img.data[i] = img.data[i+1] = img.data[i+2] = v; img.data[i+3] = 14; }
      gx.putImageData(img, 0, 0); return ctx.createPattern(g, 'repeat');
    }
    function mote(any){ return {x: Math.random()*w, y: any ? Math.random()*h : h + 6, r: Math.random()*1.2 + 0.3, vy: -(Math.random()*0.25 + 0.06), ph: Math.random()*6.28}; }
    function resize(){
      var r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return;
      w = r.width; h = r.height; narrow = w < 1000;
      dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2);
      canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      grain = makeGrain();
      dust = []; var n = Math.round(Math.min(60, w*h/22000)); for (var i = 0; i < n; i++) dust.push(mote(true));
      draw();
    }
    function ribbon(c, mul){
      var N = narrow ? c.n - 6 : c.n, mid = (N - 1)/2, step = narrow ? 10 : 12;
      var gr = ctx.createLinearGradient(0, 0, w, 0);
      gr.addColorStop(0, 'rgba(' + T.thread[0] + ',0)'); gr.addColorStop(0.22, 'rgba(' + T.thread[0] + ',1)');
      gr.addColorStop(0.62, 'rgba(' + T.thread[1] + ',1)'); gr.addColorStop(1, 'rgba(' + T.thread[0] + ',0)');
      ctx.strokeStyle = gr; ctx.lineWidth = c.lw;
      for (var i = 0; i < N; i++){
        var o = i - mid, edge = 1 - Math.abs(o)/(mid + 1);
        ctx.globalAlpha = Math.min(1, c.alpha*mul*T.threadMul*(0.2 + 0.8*edge*edge));
        ctx.beginPath();
        for (var x = -20; x <= w + 20; x += step){
          var y = h*c.y + h*c.slope*(x/w - 0.5)
                + h*c.a1*Math.sin(x*c.f1 + t*c.s1)
                + h*c.a2*Math.sin(x*c.f2 - t*c.s2 + c.ph)
                + o*c.gap*Math.cos(x*c.f3 + t*c.s3 + c.ph);
          var dx = x - P.x, dy = y - P.y, d2 = dx*dx + dy*dy;
          if (d2 < 52000 && P.s > 0.01){ y += (dy >= 0 ? 1 : -1)*Math.exp(-d2/9000)*P.s*46; }
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function draw(){
      t += 1;
      P.x += (P.tx - P.x)*0.08; P.y += (P.ty - P.y)*0.08; P.s += (P.ts - P.s)*0.05;
      T = root.getAttribute('data-theme') === 'light' ? THEMES.light : THEMES.dark;
      ctx.globalCompositeOperation = 'source-over';
      var g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, T.bg[0]); g.addColorStop(1, T.bg[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < GLOW_POS.length; i++){
        var q = GLOW_POS[i], bx = w*(q[0] + .06*Math.sin(t*.0017 + i*1.9)), by = h*(q[1] + .07*Math.cos(t*.0013 + i)), br = Math.max(w, h)*q[2];
        var rg = ctx.createRadialGradient(bx, by, 0, bx, by, br); rg.addColorStop(0, T.glows[i]); rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = T.blend;
      var mul = isHero ? 1 : 0.75;
      ribbon(R2, mul); ribbon(R1, mul);
      if (P.s > 0.01){
        var pg = ctx.createRadialGradient(P.x, P.y, 0, P.x, P.y, 280);
        pg.addColorStop(0, 'rgba(' + T.pointer + ',' + (T.pointerA*P.s).toFixed(3) + ')'); pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg; ctx.fillRect(0, 0, w, h);
      }
      for (var k = 0; k < dust.length; k++){
        var m = dust[k]; m.y += m.vy; m.x += Math.sin(t*0.008 + m.ph)*0.12;
        if (m.y < -6) dust[k] = m = mote(false);
        ctx.fillStyle = 'rgba(' + T.dust + ',' + (0.22 + 0.22*Math.sin(t*0.04 + m.ph)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 6.283); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      var cz;
      var C = function(a){ return 'rgba(' + T.calm + ',' + (a*T.calmMul).toFixed(3) + ')'; };
      if (isHero && !narrow){ cz = ctx.createLinearGradient(0, 0, w, 0); cz.addColorStop(0, C(.7)); cz.addColorStop(0.38, C(.45)); cz.addColorStop(0.6, C(0)); }
      else if (isHero){ cz = ctx.createLinearGradient(0, 0, 0, h); cz.addColorStop(0, C(0)); cz.addColorStop(0.15, C(.32)); cz.addColorStop(0.75, C(.32)); cz.addColorStop(1, C(0)); }
      else { cz = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, Math.max(w, h)*0.45); cz.addColorStop(0, C(.7)); cz.addColorStop(1, C(0)); }
      ctx.fillStyle = cz; ctx.fillRect(0, 0, w, h);
      var vg = ctx.createRadialGradient(w/2, h/2, Math.min(w, h)*0.3, w/2, h/2, Math.max(w, h)*0.8);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, T.vignette);
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = grain; ctx.fillRect(0, 0, w, h);
    }
    function loop(){ if (!scrolling) draw(); raf = visible ? requestAnimationFrame(loop) : 0; }
    function start(){ if (!reduceMotion && visible && !raf && !document.hidden) raf = requestAnimationFrame(loop); }
    section.addEventListener('pointermove', function(e){
      var r = canvas.getBoundingClientRect(); P.tx = e.clientX - r.left; P.ty = e.clientY - r.top; P.ts = 1;
      if (P.s < 0.02){ P.x = P.tx; P.y = P.ty; }
    }, {passive:true});
    section.addEventListener('pointerleave', function(){ P.ts = 0; });
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible) start(); }).observe(section);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) start(); });
    document.addEventListener('gc-theme', function(){ if (w) draw(); });
  }
  document.querySelectorAll('[data-fx]').forEach(function(s){ try { GoldField(s); } catch(e){} });

  var plates = document.querySelector('.plates');
  if (plates && !reduceMotion){
    document.querySelector('.hero').addEventListener('pointermove', function(e){
      var cx = e.clientX/innerWidth - 0.5, cy = e.clientY/innerHeight - 0.5;
      plates.querySelectorAll('.plate').forEach(function(p){
        var d = +p.dataset.depth;
        p.style.transform = 'translate3d(' + (-cx*d).toFixed(1) + 'px,' + (-cy*d).toFixed(1) + 'px,0) rotateY(' + (cx*8).toFixed(1) + 'deg) rotateX(' + (-cy*8).toFixed(1) + 'deg)';
      });
    }, {passive:true});
  }

  var search = document.getElementById('menu-search');
  if (search){
    var cats = Array.prototype.slice.call(document.querySelectorAll('.cat'));
    var chips = document.querySelector('.chips');
    var noRes = document.getElementById('no-results');
    search.addEventListener('input', function(){
      var q = search.value.trim().toLowerCase(), any = false;
      cats.forEach(function(c){
        var shown = 0;
        c.querySelectorAll('.item').forEach(function(li){ var hit = !q || li.dataset.name.indexOf(q) !== -1; li.hidden = !hit; if (hit) shown++; });
        c.hidden = shown === 0; if (shown) any = true;
        var chip = chips.querySelector('[data-cat="' + c.dataset.cat + '"]'); if (chip) chip.hidden = shown === 0;
      });
      noRes.hidden = any;
    });
    function setActive(slug){
      chips.querySelectorAll('.chip').forEach(function(ch){
        var on = ch.dataset.cat === slug; ch.classList.toggle('active', on);
        if (on){ var left = ch.offsetLeft - chips.clientWidth/2 + ch.clientWidth/2; chips.scrollLeft = left; }
      });
    }
    var spy = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) setActive(e.target.dataset.cat); });
    }, {rootMargin: '-160px 0px -60% 0px'});
    cats.forEach(function(c){ spy.observe(c); });
  }

  var vp = document.getElementById('vid-play');
  if (vp){
    vp.setAttribute('aria-label', root.lang === 'fi' ? 'Toista Gold Cafen esittelyvideo (TikTok)' : 'Play the Gold Cafe video (TikTok)');
    vp.addEventListener('click', function(){
      var f = document.createElement('iframe');
      f.src = 'https://www.tiktok.com/embed/v2/' + vp.dataset.tiktok;
      f.title = 'Gold Cafe – video'; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
      var frame = document.getElementById('vid-frame');
      var ld = document.createElement('div'); ld.className = 'vid-loading'; ld.setAttribute('role', 'status');
      ld.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>' + (root.lang === 'fi' ? 'Ladataan videota…' : 'Loading video…') + '</span>';
      f.addEventListener('load', function(){ setTimeout(function(){ frame.classList.add('loaded'); }, 600); });
      frame.replaceChild(ld, vp); frame.appendChild(f);
    });
  }

  var dlg = document.getElementById('dish');
  if (dlg && dlg.showModal){
    var dImg = document.getElementById('dlg-img'), dFig = document.getElementById('dlg-fig'), dBox = dlg.querySelector('.dlg-box');
    var dCat = document.getElementById('dlg-cat'), dName = document.getElementById('dlg-name'), dDesc = document.getElementById('dlg-desc');
    var dPrice = document.getElementById('dlg-price'), dNav = document.getElementById('dlg-nav'), dCount = document.getElementById('dlg-count');
    var list = [], idx = 0, opener = null;
    function visName(h){
      var f = h.firstChild;
      if (f && f.nodeType === 1 && f.hasAttribute('lang')){
        var s = h.querySelector(':scope > [lang="' + root.getAttribute('data-lang') + '"]');
        return (s || f).textContent.trim();
      }
      return f ? f.textContent.trim() : '';
    }
    function dataFor(el){
      if (el.classList.contains('item')){
        var img = el.querySelector('img'), cat = el.closest('.cat'), p = el.querySelector('.item-text p');
        var src = img ? img.getAttribute('src') : '';
        return {thumb: src, big: src ? src.replace('images/menu/', 'images/menu-lg/') : '',
                name: el.querySelector('h4').innerHTML, cat: cat ? cat.querySelector('h3').innerHTML : '',
                desc: p ? p.innerHTML : '', price: el.querySelector('.price').textContent, html: true,
                label: visName(el.querySelector('h4'))};
      }
      var s = el.querySelector('img').getAttribute('src');
      return {thumb: s, big: s, name: el.querySelector('h3').innerHTML, cat: el.querySelector('.tag').innerHTML,
              desc: el.querySelector('.dish-body p').innerHTML, price: el.querySelector('.dish-top b').textContent, html: true,
              label: visName(el.querySelector('h3'))};
    }
    function show(i){
      idx = (i + list.length) % list.length;
      var d = dataFor(list[idx]), has = !!d.big;
      dFig.classList.toggle('noimg', !has); dBox.classList.toggle('noimg', !has);
      if (has){
        dImg.style.opacity = '.6'; dImg.src = d.thumb; dImg.alt = d.label.trim();
        var big = new Image();
        big.onload = function(){ if (list[idx] && dataFor(list[idx]).big === d.big){ dImg.src = d.big; dImg.style.opacity = '1'; } };
        big.src = d.big;
      }
      if (d.html){ dCat.innerHTML = d.cat; dDesc.innerHTML = d.desc; } else { dCat.textContent = d.cat; dDesc.textContent = d.desc; }
      dName.innerHTML = d.name; dPrice.textContent = d.price.trim();
      dNav.hidden = list.length < 2; dCount.textContent = (idx + 1) + ' / ' + list.length;
      [1, -1].forEach(function(s){ var n = list[(idx + s + list.length) % list.length]; if (n){ var b = dataFor(n).big; if (b) (new Image()).src = b; } });
    }
    function openDish(el, group){
      list = group.filter(function(x){ return !x.hidden && x.offsetParent !== null; });
      if (list.indexOf(el) < 0) list = [el];
      opener = el; show(list.indexOf(el));
      root.classList.add('dlg-open'); dlg.showModal();
      if (window.gtag) gtag('event', 'dish_open');
      if (window.plausible) plausible('dish_open');
    }
    dlg.addEventListener('close', function(){
      root.classList.remove('dlg-open');
      var cur = list[idx];
      if (cur && cur !== opener && cur.classList.contains('item')){
        cur.scrollIntoView({block:'center'}); cur.classList.remove('flash'); void cur.offsetWidth; cur.classList.add('flash');
      }
      if (cur && cur.focus) cur.focus({preventScroll:true});
    });
    dlg.addEventListener('click', function(e){
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
      else if (e.target.closest('[data-prev]')) show(idx - 1);
      else if (e.target.closest('[data-next]')) show(idx + 1);
    });
    dlg.addEventListener('keydown', function(e){
      if (e.key === 'ArrowLeft'){ e.preventDefault(); show(idx - 1); }
      if (e.key === 'ArrowRight'){ e.preventDefault(); show(idx + 1); }
    });
    var sx = null, sy = 0;
    dlg.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
    dlg.addEventListener('touchend', function(e){
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)*1.5) show(idx + (dx < 0 ? 1 : -1));
    }, {passive:true});

    var cards = [].slice.call(document.querySelectorAll('#suosikit .dish'));
    function makeButton(el, label){
      el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-haspopup', 'dialog');
      if (label) el.setAttribute('aria-label', label);
    }
    var items = [].slice.call(document.querySelectorAll('.item'));
    function labelItems(){ items.forEach(function(li){ li.setAttribute('aria-label', visName(li.querySelector('h4')) + ', ' + li.querySelector('.price').textContent); }); }
    items.forEach(function(li){ makeButton(li); });
    labelItems(); document.addEventListener('gc-lang', labelItems);
    cards.forEach(function(c){ makeButton(c); });
    document.querySelectorAll('.plate').forEach(function(pl){ makeButton(pl); });
    function activate(el){
      if (el.classList.contains('item')) openDish(el, [].slice.call(el.closest('.items').querySelectorAll('.item')));
      else if (el.classList.contains('dish')) openDish(el, cards);
      else if (el.classList.contains('plate')){
        var group = [].slice.call(document.querySelectorAll('.plate')).map(function(pl){ return document.querySelector('.item[data-pid="' + pl.dataset.pid + '"]'); }).filter(Boolean);
        var it = document.querySelector('.item[data-pid="' + el.dataset.pid + '"]');
        if (it) openDish(it, group);
      }
    }
    document.addEventListener('click', function(e){
      var el = e.target.closest('.item, #suosikit .dish, .plate');
      if (!el || dlg.contains(el)) return;
      e.preventDefault(); activate(el);
    });
    document.addEventListener('keydown', function(e){
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.item, #suosikit .dish, .plate')){ e.preventDefault(); activate(e.target); }
    });
  }

  var plateEls = [].slice.call(document.querySelectorAll('.plate'));
  if (plateEls.length === 3){
    var BIG = {9:1, 13:1, 21:1, 26:1, 41:1, 53:1, 91:1, 109:1, 113:1, 114:1};
    var FOOD = ['ruoat','salaatit','aamupala','kakut','jaatelot','hedelmat','suolaiset'];
    var DRINK = ['smoothiet','pirtelot','kuumat'];
    var EXTRA_DRINKS = ['117','118'];
    var pick = function(cats, extra){
      return [].slice.call(document.querySelectorAll('.item')).filter(function(li){
        return li.querySelector('img') && (cats.indexOf(li.closest('.cat').dataset.cat) > -1 || (extra || []).indexOf(li.dataset.pid) > -1);
      });
    };
    var pools = {food: pick(FOOD), drink: pick(DRINK, EXTRA_DRINKS)}, queues = {food: [], drink: []};
    var shuffle = function(a){ for (var i = a.length - 1; i > 0; i--){ var k = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[k]; a[k] = t; } return a; };
    var showing = function(){ return plateEls.map(function(pl){ return pl.dataset.pid; }); };
    var next = function(kind){
      var shown = showing();
      for (var tries = 0; tries < 3; tries++){
        if (!queues[kind].length) queues[kind] = shuffle(pools[kind].slice());
        var li = queues[kind].pop();
        if (shown.indexOf(li.dataset.pid) < 0) return li;
      }
      return li;
    };
    var info = function(li){
      var h = li.querySelector('h4').cloneNode(true), badge = h.querySelector('.badge'); if (badge) badge.remove();
      var pid = li.dataset.pid;
      return {pid: pid, name: h.innerHTML, price: li.querySelector('.price').textContent.trim().replace(',00 ', ' '),
              src: BIG[pid] ? 'images/feat-' + pid + '.webp' : li.querySelector('img').getAttribute('src').replace('images/menu/', 'images/menu-lg/')};
    };
    var label = function(pl){
      var cap = pl.querySelector('figcaption'), s = cap.querySelector(':scope > [lang="' + root.getAttribute('data-lang') + '"]');
      var name = s ? s.textContent : cap.firstChild.textContent;
      pl.setAttribute('aria-label', name.trim() + ', ' + cap.querySelector('b').textContent);
    };
    var put = function(pl, d){
      pl.querySelector('img').src = d.src;
      pl.querySelector('figcaption').innerHTML = d.name + '<b>' + d.price + '</b>';
      pl.dataset.pid = d.pid; label(pl);
    };
    var load = function(src){ return new Promise(function(res){ var im = new Image(); im.onload = im.onerror = function(){ res(); }; im.src = src; }); };
    var upcoming = null;
    var prepare = function(){
      upcoming = [next('food'), next('drink'), next('food')].map(info);
      return Promise.all(upcoming.map(function(d){ return load(d.src); }));
    };
    var ready = prepare();
    var rotate = function(){
      if (document.hidden) return;
      var set = upcoming;
      ready.then(function(){
        plateEls.forEach(function(pl, i){
          if (reduceMotion){ put(pl, set[i]); return; }
          setTimeout(function(){
            pl.classList.add('out');
            setTimeout(function(){ put(pl, set[i]); pl.classList.remove('out'); }, 520);
          }, i * 220);
        });
        ready = prepare();
      });
    };
    plateEls.forEach(label);
    document.addEventListener('gc-lang', function(){ plateEls.forEach(label); });
    setInterval(rotate, 60000);
  }

  var ml = document.getElementById('map-load');
  if (ml){
    ml.addEventListener('click', function(){
      var f = document.createElement('iframe');
      f.title = root.lang === 'fi' ? 'Gold Cafe kartalla' : 'Gold Cafe on the map';
      f.referrerPolicy = 'no-referrer';
      f.src = 'https://www.google.com/maps?q=Visbynkuja+2,+00930+Helsinki&output=embed';
      ml.parentNode.replaceChild(f, ml);
    });
  }

  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-track]'); if(!a) return;
    if (window.gtag) gtag('event', a.dataset.track);
    if (window.plausible) plausible(a.dataset.track);
  });
  // Links like lioncafe.fi/#ruokalista (the table QR cards): the browser jumps to the section
  // before fonts have loaded. Safari doesn't keep the target in place when the content above
  // grows, so line it up again once the page has settled, unless the visitor already scrolled.
  var hashTarget = null;
  try { if (location.hash.length > 1) hashTarget = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch(e){}
  if (hashTarget){
    var realign = function(){
      if (window.gcVisitorMoved) return;   // set by theme.js on the first scroll or tap
      var prev = root.style.scrollBehavior; root.style.scrollBehavior = 'auto';
      hashTarget.scrollIntoView(true);
      root.style.scrollBehavior = prev;
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(realign);
    window.addEventListener('load', function(){ realign(); setTimeout(realign, 400); });
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
