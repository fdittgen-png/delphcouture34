/* ================================================================
   DELPH COUTURE 34 — interactions
   Navigation · reveals · défilé · photo viewer · costume switch ·
   avant/après · contact form (mailto) · map on request
   Every block checks for its element: pages use only what they need.
   ================================================================ */
{
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* --- Navigation: takes the colours of the section under it --- */

  const nav = $('.nav');
  const darkBlocks = $$('.nuit').filter((el) => el.matches('section, header, footer'));
  let navQueued = false;

  const paintNav = () => {
    navQueued = false;
    const middle = nav.offsetHeight / 2;
    nav.classList.toggle('en-haut', scrollY < 24);
    nav.classList.toggle('sur-nuit', darkBlocks.some((el) => {
      const box = el.getBoundingClientRect();
      return box.top <= middle && box.bottom > middle;
    }));
  };
  const queueNav = () => {
    if (!navQueued) requestAnimationFrame(paintNav);
    navQueued = true;
  };
  addEventListener('scroll', queueNav, { passive: true });
  /* Lazy images move the page without a scroll event */
  new ResizeObserver(queueNav).observe(document.body);
  paintNav();

  const menu = $('.menu');
  const menuButton = $('.menu-bouton');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-ouvert', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    $$('main, .pied').forEach((el) => { el.inert = open; });
  };
  if (menu) {
    menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('menu-ouvert')) {
        setMenu(false);
        menuButton.focus();
      }
    });
    matchMedia('(min-width: 1000px)').addEventListener('change', () => setMenu(false));
  }

  /* --- Reveals --- */

  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('vu');
      revealer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.rev').forEach((el) => revealer.observe(el));

  /* --- Défilé: arrows for the native horizontal scroller --- */

  const runway = $('.defile');
  if (runway) {
    const [previous, next] = $$('.fleche');
    const walk = (direction) => runway.scrollBy({ left: direction * runway.clientWidth * 0.7, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    const update = () => {
      previous.disabled = runway.scrollLeft < 8;
      next.disabled = runway.scrollLeft + runway.clientWidth > runway.scrollWidth - 8;
    };
    previous.addEventListener('click', () => walk(-1));
    next.addEventListener('click', () => walk(1));
    runway.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(runway);
    update();
  }

  /* --- Photo viewer: the photograph grows out of the page --- */

  const viewer = $('.visionneuse');
  const pieces = $$('.piece');
  if (viewer && pieces.length) {
    const photo = $('img', viewer);
    const [caption, counter] = $$('figcaption span', viewer);
    const link = (i) => $('a', pieces[i]);
    let index = 0;

    const show = (i) => {
      index = (i + pieces.length) % pieces.length;
      const thumb = $('img', pieces[index]);
      photo.src = link(index).href;
      photo.alt = thumb.alt;
      caption.textContent = $('figcaption', pieces[index]).firstChild.textContent.trim();
      counter.textContent = `${index + 1} / ${pieces.length}`;
    };
    /* The thumbnail and the large photo share a name for one transition */
    const morph = (from, to, change) => {
      if (!document.startViewTransition || reducedMotion.matches) return change();
      from.style.viewTransitionName = 'photo';
      const transition = document.startViewTransition(async () => {
        from.style.viewTransitionName = '';
        change();
        to().style.viewTransitionName = 'photo';
        await Promise.race([photo.decode().catch(() => {}), new Promise((done) => setTimeout(done, 400))]);
      });
      transition.finished.finally(() => { to().style.viewTransitionName = ''; });
    };
    const close = () => {
      if (!viewer.open) return;
      const thumb = $('img', pieces[index]);
      pieces[index].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      morph(photo, () => thumb, () => viewer.close());
    };

    pieces.forEach((piece, i) => link(i).addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      morph($('img', piece), () => photo, () => { show(i); viewer.showModal(); });
    }));
    $('.vis-fermer').addEventListener('click', close);
    $('.vis-avant').addEventListener('click', () => show(index - 1));
    $('.vis-apres').addEventListener('click', () => show(index + 1));
    viewer.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    viewer.addEventListener('close', () => link(index).focus({ preventScroll: true }));
    viewer.addEventListener('click', (e) => { if (!e.target.closest('button')) close(); });
    viewer.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    let touchX = null;
    viewer.addEventListener('touchstart', (e) => { touchX = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    viewer.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const moved = e.changedTouches[0].clientX - touchX;
      if (Math.abs(moved) > 50) show(index + (moved < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* --- Changement de costume --- */

  const dressing = $('.loge');
  if (dressing) {
    const outfits = $$('picture', dressing);
    const choices = $$('.loge-choix button');
    let worn = 0;
    const wear = (i) => {
      worn = i;
      outfits.forEach((el, j) => el.classList.toggle('actif', j === i));
      choices.forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)));
    };
    dressing.addEventListener('click', () => wear(1 - worn));
    choices.forEach((el, i) => el.addEventListener('click', () => wear(i)));
  }

  /* --- Avant / après --- */

  const slider = $('.avant-apres');
  if (slider) {
    const handle = $('.poignee', slider);
    let position = 50;
    const place = (value) => {
      position = Math.min(97, Math.max(3, value));
      slider.style.setProperty('--ba', `${position}%`);
      handle.setAttribute('aria-valuenow', String(Math.round(position)));
    };
    const follow = (e) => {
      const box = slider.getBoundingClientRect();
      place(((e.clientX - box.left) / box.width) * 100);
    };
    slider.addEventListener('pointerdown', (e) => { slider.setPointerCapture(e.pointerId); follow(e); });
    slider.addEventListener('pointermove', (e) => { if (slider.hasPointerCapture(e.pointerId)) follow(e); });
    handle.addEventListener('keydown', (e) => {
      const target = { ArrowLeft: position - 5, ArrowRight: position + 5, Home: 0, End: 100 }[e.key];
      if (target === undefined) return;
      e.preventDefault();
      place(target);
    });
  }

  /* --- Contact form: opens the visitor's own mail application --- */

  const form = $('#contact-form');
  if (form) {
    const status = $('#form-status');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = (key) => form.elements[key].value.trim();
      const missing = ['name', 'email', 'message'].filter((key) => {
        const empty = !value(key);
        form.elements[key].setAttribute('aria-invalid', String(empty));
        return empty;
      });
      if (missing.length) {
        status.textContent = 'Merci de remplir votre nom, votre email et votre message.';
        form.elements[missing[0]].focus();
        return;
      }
      const service = value('service');
      const subject = `Demande — ${service || 'renseignement'} — ${value('name')}`;
      const body = `Bonjour Delphine,\n\n${value('message')}\n\n---\nNom : ${value('name')}\nEmail : ${value('email')}\nProjet : ${service || 'Non précisé'}`;
      status.textContent = 'Votre messagerie s’ouvre avec le message prêt à envoyer. Si rien ne se passe, écrivez à roger.delphe1@orange.fr';
      location.href = `mailto:roger.delphe1@orange.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* --- Map: Google is contacted only when the visitor asks --- */

  const mapRequest = $('#map-request');
  if (mapRequest) {
    const button = $('button', mapRequest);
    button.hidden = false;
    button.addEventListener('click', () => {
      const map = document.createElement('iframe');
      map.src = mapRequest.dataset.mapSrc;
      map.title = 'Carte : atelier Delph Couture 34, Castelnau-de-Guers';
      map.referrerPolicy = 'no-referrer-when-downgrade';
      mapRequest.replaceWith(map);
      map.focus();
    });
  }
}
