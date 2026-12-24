/* ============================================================
   Pioneer Beach RV Resort — shared site script
   - Loads the header & footer components into every page
   - Handles navigation between the separate page files
   - Keeps all original interactive behaviour (gallery, lightbox,
     calendar, testimonials, faqs, mobile nav, toasts)
   NOTE: components are loaded with fetch(), so run the site
   through a local server (e.g. VS Code "Live Server" or
   `python -m http.server`) rather than opening the file directly.
   ============================================================ */

/* Map a page slug to its HTML file. 'home' is index.html. */
/* Bump on deploy so browsers pick up new partials instead of a cached copy. */
const ASSET_V='20261222b';

function pageUrl(p){ return (p === 'home' || !p) ? '/' : '/' + p; }

/* Current page slug, tolerant of both /amenities and /amenities.html. */
function currentSlug(){
  const seg = (location.pathname.replace(/\/+$/,'').split('/').pop() || '').toLowerCase();
  return seg.replace(/\.html$/,'') || 'home';
}

/* Navigate to a real page. Replaces the old SPA show/hide logic
   so every existing onclick="showPage('x')" now just works. */
function showPage(p){ window.location.href = pageUrl(p); }

/* Inject a shared component (header/footer) into a placeholder. */
async function loadComponent(id, url){
  const host = document.getElementById(id);
  if(!host) return;
  try{
    const res = await fetch(url);
    if(!res.ok) throw new Error(res.status);
    host.innerHTML = await res.text();
    highlightActiveNav();
    syncHeaderOffset();
    if(window.iconify) window.iconify(host);
  }catch(err){
    console.warn('Component "' + url + '" could not be loaded. ' +
      'Serve the site through a local server (Live Server / python -m http.server).', err);
  }
}

/* The header partial renders an in-flow banner above the fixed navbar, so a
   100vh hero always hung that many pixels below the fold (and took the
   "Scroll to Explore" cue with it). Publish the banner's real height as a
   custom property and let the hero subtract it. */
function syncHeaderOffset(){
  const host = document.getElementById('site-header');
  if(!host) return;
  const h = Math.round(host.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--hdr-static', h + 'px');
}

/* Add an "active" state to the nav item matching the current page. */
function highlightActiveNav(){
  const here = currentSlug();
  document.querySelectorAll('#navbar a, .mobile-nav a').forEach(a=>{
    const oc = a.getAttribute('onclick') || '';
    const m = oc.match(/showPage\('([^']*)'\)/);
    if(m && (m[1] || 'home').toLowerCase() === here) a.classList.add('current');
  });
}

function toggleMobileNav(){document.getElementById('mobileNav').classList.toggle('open')}
function closeMobileNav(){document.getElementById('mobileNav').classList.remove('open')}
function toggleFaq(e){e.parentElement.classList.toggle('open')}
function filterGallery(c,b){document.querySelectorAll('.filter-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');const items=document.querySelectorAll('.gallery-masonry .gallery-item');let n=0;items.forEach(i=>{const show=(c==='all'||i.dataset.cat===c);if(show){i.style.display='block';i.classList.remove('in');setTimeout(()=>i.classList.add('in'),20+n*45);n++}else{i.classList.remove('in');i.style.display='none'}})}
function revealGallery(){const items=document.querySelectorAll('.gallery-masonry .gallery-item');items.forEach((i,n)=>{i.classList.remove('in');if(i.style.display!=='none')setTimeout(()=>i.classList.add('in'),60+n*55)})}

const lbSrc={img1:'stpat',img3:'kite',img4:'park_pond',img6:'sunset_wide',img7:'sunset_ships',img8:'potluck',img10:'moorhen',img12:'park_dusk'};
function openLightbox(k,c){document.getElementById('lightboxImg').src=(window.IMG&&IMG[lbSrc[k]])||'';document.getElementById('lightboxCaption').textContent=c||'';document.getElementById('lightbox').classList.add('open')}
/* Hero slideshow: one photograph at a time, crossfading. Scott asked for
   scrolling images in place of the collage; a still wall had to be dimmed
   so hard to keep the headline readable that the colour went out of it. */
function initHeroSlides(){
  var wrap=document.querySelector('.home-hero-photo.is-slides');
  if(!wrap) return;
  var s=[].slice.call(wrap.querySelectorAll('img'));
  if(!s.length) return;
  s[0].classList.add('on');
  if(s.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  s[0].classList.add('kb');
  var i=0;
  setInterval(function(){
    s[i].classList.remove('on','kb');
    i=(i+1)%s.length;
    s[i].classList.add('on','kb');
  },5600);
}

/* The availability bar hands off to CampSpot. CampSpot's own URL format
   for pre-filled dates is not published here, so the dates are carried as
   query parameters and ignored unless they add support for them. */
function openBooking(f){
  var q=[];
  if(f.arrive.value) q.push('arrive='+encodeURIComponent(f.arrive.value));
  if(f.depart.value) q.push('depart='+encodeURIComponent(f.depart.value));
  if(f.guests.value) q.push('guests='+encodeURIComponent(f.guests.value));
  var url='https://www.campspot.com/book/pioneer-beach-tx'+(q.length?'?'+q.join('&'):'');
  window.open(url,'_blank','noopener');
  return false;
}
function openPhoto(src,c){document.getElementById('lightboxImg').src=src;document.getElementById('lightboxCaption').textContent=c||'';document.getElementById('lightbox').classList.add('open')}
function closeLightbox(e){if(e.target.id==='lightbox'||e.target.classList.contains('lightbox-close'))document.getElementById('lightbox').classList.remove('open')}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('lightbox').classList.remove('open')});

function switchExplore(t,b){document.querySelectorAll('.explore-tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.explore-content-panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById('explore-'+t).classList.add('active')}

let calDate=new Date(2026,3,1);const calEv=[7,12,18,19,25,26];
function renderCalendar(){const g=document.getElementById('calGrid'),l=document.getElementById('calMonthLabel');if(!g||!l)return;const m=['January','February','March','April','May','June','July','August','September','October','November','December'];l.textContent=m[calDate.getMonth()]+' '+calDate.getFullYear();const f=new Date(calDate.getFullYear(),calDate.getMonth(),1).getDay(),d=new Date(calDate.getFullYear(),calDate.getMonth()+1,0).getDate(),t=new Date();let h=['S','M','T','W','T','F','S'].map(x=>'<div class="cal-day-header">'+x+'</div>').join('');for(let i=0;i<f;i++)h+='<div class="cal-day empty"></div>';for(let i=1;i<=d;i++){const isT=i===t.getDate()&&calDate.getMonth()===t.getMonth()&&calDate.getFullYear()===t.getFullYear();h+='<div class="cal-day'+(isT?' today':'')+(calEv.includes(i)?' has-event':'')+'">'+i+'</div>'}g.innerHTML=h}
function changeMonth(d){calDate.setMonth(calDate.getMonth()+d);renderCalendar()}
/* Post a form to the PHP handler without leaving the page.
   Used by the contact form and the footer newsletter signup. */
function submitSiteForm(form, type){
  const btn = form.querySelector('button[type=submit], button');
  const label = btn ? btn.innerHTML : '';
  if(btn){ btn.disabled = true; btn.style.opacity = '.65'; }

  const data = new FormData(form);
  data.append('form_type', type);

  fetch('/form-handler.php', { method:'POST', body:data })
    .then(r => r.json().catch(()=>({ok:r.ok})))
    .then(res => {
      if(res && res.ok){
        form.reset();
        showToast(type === 'newsletter'
          ? 'Thanks for subscribing!'
          : 'Thanks! We will reply within 24 hours.');
      } else {
        showToast((res && res.error) || 'Sorry, that could not be sent. Please call 1-888-480-3246.');
      }
    })
    .catch(() => showToast('Sorry, that could not be sent. Please call 1-888-480-3246.'))
    .finally(() => { if(btn){ btn.disabled = false; btn.style.opacity = ''; btn.innerHTML = label; } });

  return false;   // never let the browser navigate
}

function showToast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),4000)}

// TESTIMONIAL SLIDER
let testiPos=0;
function slideTestimonials(dir){const slider=document.getElementById('testiSlider');if(!slider)return;const cards=slider.querySelectorAll('.testi-card');const cardW=cards[0].offsetWidth+parseFloat(getComputedStyle(slider).gap||24);const visible=Math.floor(slider.parentElement.offsetWidth/cardW);const maxPos=Math.max(0,cards.length-visible);testiPos=Math.max(0,Math.min(testiPos+dir,maxPos));slider.style.transform='translateX(-'+(testiPos*cardW)+'px)';cards.forEach((c,i)=>c.classList.toggle('active',i===testiPos))}

function initFadeUps(){const o=new IntersectionObserver(e=>{e.forEach(x=>{if(x.isIntersecting){x.target.classList.add('visible');o.unobserve(x.target)}})},{threshold:.08,rootMargin:'0px 0px -40px 0px'});document.querySelectorAll('.fade-up:not(.visible),.stagger:not(.visible),.reveal-scale:not(.visible)').forEach(e=>o.observe(e))}

/* Scroll-driven extras: progress bar, navbar depth, back-to-top button. */
function initScrollFx(){
  // Inject the elements once.
  if(!document.getElementById('scrollProgress')){
    const bar = document.createElement('div'); bar.id = 'scrollProgress';
    document.body.appendChild(bar);
  }
  if(!document.getElementById('backToTop')){
    const btn = document.createElement('button');
    btn.id = 'backToTop'; btn.type = 'button';
    btn.setAttribute('aria-label','Back to top');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    btn.addEventListener('click', ()=>window.scrollTo({top:0,behavior:'smooth'}));
    document.body.appendChild(btn);
  }
  const bar = document.getElementById('scrollProgress');
  const btn = document.getElementById('backToTop');
  let ticking = false;
  function onScroll(){
    if(ticking) return; ticking = true;
    requestAnimationFrame(()=>{
      const y = window.scrollY || document.documentElement.scrollTop;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      const nav = document.getElementById('navbar');
      if(nav) nav.classList.toggle('scrolled', y > 10);
      btn.classList.toggle('show', y > 600);
      ticking = false;
    });
  }
  window.addEventListener('resize', syncHeaderOffset, {passive:true});
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
}

/* Resort feature tiles open their own .rf-detail block in a dialog.
   The copy lives in the page markup, so nothing is duplicated here. */
/* Things to Do prints its photographs in a row under each section
   instead of behind a pop-up. A thumbnail swaps the big picture above
   it; nothing opens, nothing covers the page. */
function initPhotoStrips(){
  const strips = document.querySelectorAll('.ttd-strip');
  if(!strips.length) return;

  strips.forEach(strip => {
    const fig = strip.closest('.ttd-figure');
    const main = fig && fig.querySelector('.ttd-fig-img');
    if(!main) return;
    const firstAlt = main.getAttribute('alt') || '';

    strip.addEventListener('click', e => {
      const btn = e.target.closest('.ttd-thumb');
      if(!btn) return;
      const full = btn.getAttribute('data-full');
      if(!full || main.getAttribute('src') === full) return;

      const next = new Image();
      /* The first thumbnail is the picture the page loaded with, so it
         keeps its written alt text; the rest have none of their own. */
      const label = btn.getAttribute('aria-label') || '';
      const alt = btn === strip.querySelector('.ttd-thumb')
                    ? firstAlt : label.replace(/^Show /, '');
      next.onload = () => {
        main.src = full;
        main.alt = alt;
        fig.classList.remove('is-swapping');
      };
      next.onerror = () => fig.classList.remove('is-swapping');
      fig.classList.add('is-swapping');
      next.src = full;

      strip.querySelectorAll('.ttd-thumb').forEach(t => t.classList.toggle('is-active', t === btn));
    });
  });
}

function initFeatureModal(){
  /* .ttd-group is the day-trip bubble on Things to Do: same pop-up,
     different shape. */
  const tiles = document.querySelectorAll('.rf-tile, .ttd-group');
  if(!tiles.length) return;

  let overlay = document.getElementById('rfModal');
  if(!overlay){
    overlay = document.createElement('div');
    overlay.id = 'rfModal';
    overlay.className = 'rfm-overlay';
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.innerHTML =
      '<div class="rfm-dialog">' +
        '<button class="rfm-close" type="button" aria-label="Close">&#10005;</button>' +
        '<figure class="rfm-figure" hidden><img alt=""></figure>' +
        '<div class="rfm-body"><span class="rfm-tag" hidden></span><h3></h3>' +
        '<div class="rfm-content"></div>' +
        '<div class="rfm-strip" hidden></div></div>' +
      '</div>';
    document.body.appendChild(overlay);
  }

  const dialog  = overlay.querySelector('.rfm-dialog');
  const figure  = overlay.querySelector('.rfm-figure');
  const figImg  = overlay.querySelector('.rfm-figure img');
  const tagEl   = overlay.querySelector('.rfm-tag');
  const titleEl = overlay.querySelector('.rfm-body h3');
  const content = overlay.querySelector('.rfm-content');
  const strip   = overlay.querySelector('.rfm-strip');
  let lastFocus = null;

  function open(tile){
    const detail = tile.querySelector('.rf-detail');
    if(!detail) return;
    lastFocus = tile;

    const img = tile.querySelector('img');
    const alt = tile.getAttribute('data-modal-img');   // icon tiles can still have a photo
    if(img){ figImg.src = img.getAttribute('src'); figImg.alt = img.getAttribute('alt') || ''; figure.hidden = false; }
    else if(alt){ figImg.src = alt; figImg.alt = ''; figure.hidden = false; }
    else { figure.hidden = true; figImg.removeAttribute('src'); }

    const tag = tile.querySelector('.rf-tag');
    if(tag){ tagEl.textContent = tag.textContent; tagEl.hidden = false; }
    else { tagEl.hidden = true; }

    const h = tile.querySelector('h4');
    titleEl.innerHTML = h ? h.innerHTML : '';
    overlay.setAttribute('aria-label', (h ? h.textContent : 'Resort feature').trim());
    content.innerHTML = detail.innerHTML;

    /* Day trips list a photograph beside each destination. Clicking one
       shows it at the top of the dialog, the way the Amenities
       thumbnails do. */
    content.querySelectorAll('.ttd-dest img').forEach(im => {
      im.setAttribute('role','button');
      im.setAttribute('tabindex','0');
      const name = im.closest('.ttd-dest').querySelector('h5');
      im.setAttribute('aria-label','Show ' + (name ? name.textContent.trim() : 'this photo') + ' at full size');
    });

    /* Photo strip: the tile names a folder and how many shots are in it.
       Thumbnails are built here so nothing downloads until this opens. */
    const named = (tile.getAttribute('data-photos') || '').split(',')
                    .map(x => x.trim()).filter(Boolean);
    const folder = tile.getAttribute('data-gallery');
    const shots  = parseInt(tile.getAttribute('data-shots') || '0', 10);
    if(named.length){
      /* These tiles name their own files; thumbnails sit beside them.
         data-photodir says which folder, so Amenities and Things to Do
         can both use this. */
      const dir = 'assets/img/' + (tile.getAttribute('data-photodir') || 'am') + '/';
      const html = named.map(f =>
        '<button type="button" class="rfm-thumb" data-full="' + dir + f + '">' +
          '<img src="' + dir + 'thumbs/' + f + '" alt="" loading="lazy">' +
        '</button>').join('');
      strip.innerHTML = '<p class="rfm-striplabel">' + named.length + ' photos</p>' +
                        '<div class="rfm-thumbs">' + html + '</div>';
      strip.hidden = false;
    } else if(folder && shots > 0){
      let html = '';
      for(let i = 1; i <= shots; i++){
        const n = String(i).padStart(2, '0');
        const full = 'assets/img/gallery/' + folder + '/' + n + '.jpg';
        html += '<button type="button" class="rfm-thumb" data-full="' + full + '">' +
                  '<img src="assets/img/gallery/' + folder + '/' + n + '_t.jpg" alt="" loading="lazy">' +
                '</button>';
      }
      strip.innerHTML = '<p class="rfm-striplabel">' + shots + ' photos</p>' +
                        '<div class="rfm-thumbs">' + html + '</div>';
      strip.hidden = false;
    } else {
      strip.hidden = true;
      strip.innerHTML = '';
    }

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    dialog.scrollTop = 0;
    overlay.querySelector('.rfm-close').focus();
  }

  function close(){
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if(lastFocus){ lastFocus.focus(); lastFocus = null; }
  }

  tiles.forEach(t => {
    t.addEventListener('click', e => {
      if(e.target.closest('a')) return;      // let real links through
      open(t);
    });
    t.addEventListener('keydown', e => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(t); }
    });
  });

  function showInFigure(src, alt){
    figImg.src = src;
    figImg.alt = alt || '';
    figure.hidden = false;
    figure.scrollIntoView({block:'nearest', behavior:'smooth'});
  }

  overlay.addEventListener('keydown', e => {
    if(e.key !== 'Enter' && e.key !== ' ') return;
    const dest = e.target.closest('.ttd-dest img');
    if(!dest) return;
    e.preventDefault();
    dest.click();
  });

  overlay.addEventListener('click', e => {
    const dest = e.target.closest('.ttd-dest img');
    if(dest){
      showInFigure(dest.getAttribute('src'), dest.getAttribute('alt'));
      content.querySelectorAll('.ttd-dest img').forEach(i => i.classList.toggle('is-showing', i === dest));
      return;
    }
    const thumb = e.target.closest('.rfm-thumb');
    if(thumb){
      figImg.src = thumb.getAttribute('data-full');
      figure.hidden = false;
      strip.querySelectorAll('.rfm-thumb').forEach(t => t.classList.toggle('active', t === thumb));
      figure.scrollIntoView({block:'nearest', behavior:'smooth'});
      return;
    }
    if(e.target === overlay) close();
  });
  overlay.querySelector('.rfm-close').addEventListener('click', close);
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && overlay.classList.contains('open')) close();
  });
}

/* Startup: load shared components, then original page init. */
document.addEventListener('DOMContentLoaded', ()=>{
  // the design options load their own header partial
  var hdr=document.getElementById('site-header');
  var v=hdr&&hdr.dataset.variant;
  loadComponent('site-header', 'partials/header'+(v?'-'+v:'')+'.html?v='+ASSET_V);
  loadComponent('site-footer', 'partials/footer.html?v='+ASSET_V);
  if(window.iconify) window.iconify(document.body); // swap emoji -> SVG in page content
  renderCalendar();
  initFadeUps();
  initScrollFx();
  initFeatureModal();
  initPhotoStrips();
  initHeroSlides();
  // The old SPA revealed the gallery when you navigated to it; with
  // separate pages we trigger it here whenever the gallery is present.
  if(document.querySelector('.gallery-masonry')) setTimeout(revealGallery, 200);
});
