/* ═══════════════════════════════════════════════════════════════════
   JUBAIRIYA.KP — script.js
═══════════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {

  /* ── 1. CUSTOM CURSOR ── */
  var cursor = document.getElementById('cursor');
  var ring   = document.getElementById('cursorRing');
  var mx = 0, my = 0, rx = 0, ry = 0;

  if (cursor && ring) {
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      cursor.style.left = mx + 'px'; cursor.style.top = my + 'px';
    });
    (function animRing() {
      rx += (mx - rx) * 0.1; ry += (my - ry) * 0.1;
      ring.style.left = Math.round(rx) + 'px'; ring.style.top = Math.round(ry) + 'px';
      requestAnimationFrame(animRing);
    })();
    var targets = 'a, button, .work-card, .proc-step, .tool-tile, .tag, .tab-btn';
    document.querySelectorAll(targets).forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.style.width='50px'; ring.style.height='50px'; ring.style.opacity='0.2'; cursor.style.transform='translate(-50%,-50%) scale(1.5)'; });
      el.addEventListener('mouseleave', function () { ring.style.width='30px'; ring.style.height='30px'; ring.style.opacity='0.4'; cursor.style.transform='translate(-50%,-50%) scale(1)'; });
    });
  }

  /* ── 2. NAVBAR ── */
  var navbar   = document.getElementById('navbar');
  var toggle   = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  var navClose = document.getElementById('navClose');
  var navOverlay = document.getElementById('navOverlay');

  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive:true });
  }

  function openMenu() {
    navLinks.classList.add('open');
    if (navOverlay) navOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    var spans = toggle.querySelectorAll('span');
    spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'translateY(-6.5px) rotate(-45deg)';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    if (navOverlay) navOverlay.classList.remove('open');
    document.body.style.overflow = '';
    var spans = toggle.querySelectorAll('span');
    spans[0].style.transform = ''; spans[1].style.opacity = ''; spans[2].style.transform = '';
  }

  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.contains('open');
      if (isOpen) { closeMenu(); } else { openMenu(); }
    });

    if (navClose) {
      navClose.addEventListener('click', closeMenu);
    }
    if (navOverlay) {
      navOverlay.addEventListener('click', closeMenu);
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) closeMenu();
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ── 3. WORKS FILTER TABS ── */
  var allCards = document.querySelectorAll('.work-card');

  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      // Update active button
      document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');

      var cat = btn.getAttribute('data-cat');

      allCards.forEach(function (card) {
        var cardCat = card.getAttribute('data-cat');
        if (cat === 'all' || cardCat === cat) {
          card.classList.add('visible');
          card.style.display = '';
        } else {
          card.classList.remove('visible');
          // Use a tiny delay so the opacity transition plays before hiding
          card.style.display = 'none';
        }
      });
    });
  });

  /* ── 4. SCROLL REVEAL ── */
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold:0.08, rootMargin:'0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(function (el) { revealObs.observe(el); });

  /* ── 5. GALLERY LIGHTBOX ── */
  var imgList = [], imgIdx = 0;
  window.openGallery = function (cardEl, startIdx) {
    if (!cardEl || !cardEl.querySelector('.real-img')) return;
    imgList = [];
    var cat = cardEl.getAttribute('data-cat');
    document.querySelectorAll('.work-card[data-cat="' + cat + '"] .real-img').forEach(function (img) {
      var nameEl = img.closest('.work-card').querySelector('.wc-name');
      imgList.push({ src:img.src, caption:nameEl ? nameEl.textContent : '' });
    });
    if (!imgList.length) return;
    buildSlides(); goTo(startIdx || 0);
    document.getElementById('glb').classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  function closeGallery() { var g=document.getElementById('glb'); if(g){g.classList.remove('open');} document.body.style.overflow=''; }
  function buildSlides() {
    var track=document.getElementById('glbTrack'); var dotsWrap=document.getElementById('glbDots');
    if (!track||!dotsWrap) return;
    track.innerHTML=''; dotsWrap.innerHTML='';
    imgList.forEach(function(item,i){
      var slide=document.createElement('div'); slide.className='glb-slide';
      var img=document.createElement('img'); img.src=item.src; img.alt=item.caption;
      slide.appendChild(img); track.appendChild(slide);
      var dot=document.createElement('button'); dot.className='glb-dot'+(i===0?' on':'');
      dot.setAttribute('aria-label','Image '+(i+1));
      dot.addEventListener('click',function(){goTo(i);}); dotsWrap.appendChild(dot);
    });
    var multi=imgList.length>1;
    var prev=document.getElementById('glbPrev'); var next=document.getElementById('glbNext');
    if(prev) prev.style.visibility=multi?'visible':'hidden';
    if(next) next.style.visibility=multi?'visible':'hidden';
  }
  function goTo(n) {
    imgIdx=(n+imgList.length)%imgList.length;
    var track=document.getElementById('glbTrack'); if(track) track.style.transform='translateX(-'+imgIdx*100+'%)';
    document.querySelectorAll('.glb-dot').forEach(function(d,i){d.classList.toggle('on',i===imgIdx);});
    var cap=document.getElementById('glbCaption'); var ctr=document.getElementById('glbCounter');
    if(cap) cap.textContent=imgList[imgIdx].caption;
    if(ctr) ctr.textContent=(imgIdx+1)+' / '+imgList.length;
  }
  var glbClose=document.getElementById('glbClose'); var glbBg=document.getElementById('glbBg');
  var glbPrev=document.getElementById('glbPrev');  var glbNext=document.getElementById('glbNext');
  if(glbClose) glbClose.addEventListener('click',closeGallery);
  if(glbBg)    glbBg.addEventListener('click',function(e){if(e.target===glbBg) closeGallery();});
  if(glbPrev)  glbPrev.addEventListener('click',function(){goTo(imgIdx-1);});
  if(glbNext)  glbNext.addEventListener('click',function(){goTo(imgIdx+1);});
  document.addEventListener('keydown',function(e){
    var g=document.getElementById('glb'); if(!g||!g.classList.contains('open')) return;
    if(e.key==='Escape') closeGallery();
    if(e.key==='ArrowLeft') goTo(imgIdx-1);
    if(e.key==='ArrowRight') goTo(imgIdx+1);
  });
  var swipeStart=0; var glbStage=document.querySelector('.glb-stage');
  if(glbStage){
    glbStage.addEventListener('touchstart',function(e){swipeStart=e.touches[0].clientX;},{passive:true});
    glbStage.addEventListener('touchend',function(e){var diff=swipeStart-e.changedTouches[0].clientX; if(Math.abs(diff)>50) goTo(diff>0?imgIdx+1:imgIdx-1);},{passive:true});
  }

  /* ── 6. SMOOTH SCROLL ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1); if (!id) return;
      var target = document.getElementById(id); if (!target) return;
      e.preventDefault();
      var navH = navbar ? navbar.getBoundingClientRect().height : 70;
      window.scrollTo({ top:target.getBoundingClientRect().top + window.scrollY - navH, behavior:'smooth' });
    });
  });

}); // end DOMContentLoaded


/* ── PROJECT PAGE: Image scroll reveal ── */
(function () {
  var imgItems = document.querySelectorAll('.proj-img-item');
  if (!imgItems.length) return;
  var imgObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); imgObs.unobserve(entry.target); }
    });
  }, { threshold:0.08, rootMargin:'0px 0px -40px 0px' });
  imgItems.forEach(function (el) { imgObs.observe(el); });
})();


/* ── PROCESS CARDS: stagger scroll animation ── */
(function () {
  var steps = document.querySelectorAll('.proc-step');
  if (!steps.length) return;

  var triggered = false;
  var procObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        steps.forEach(function (card, i) {
          setTimeout(function () { card.classList.add('ps-visible'); }, i * 90);
        });
        procObs.disconnect();
      }
    });
  }, { threshold: 0.12 });

  var grid = document.querySelector('.proc-steps');
  if (grid) procObs.observe(grid);
})();
