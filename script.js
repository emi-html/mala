const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Header turns solid once the hero is nearly gone
const top_ = $('#top');
new IntersectionObserver(([e]) => top_.classList.toggle('solid', e.intersectionRatio < 1), { rootMargin: '-64px 0px 0px', threshold: [0, 1] }).observe($('.hero-foot'));

// Underline the current section in the header
const links = $$('.top-links a');
const spy = new IntersectionObserver(es => es.forEach(e => {
  const a = links.find(l => l.hash === '#' + e.target.id);
  a.classList.toggle('on', e.isIntersecting);
}), { rootMargin: '-45% 0px -54%' });
links.forEach(a => spy.observe($(a.hash)));

// Full-screen menu closes when a link is chosen
const menu = $('#menu');
menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover?.(); });

// Carousels: native scroll-snap, with buttons and a counter on top
$$('[data-carousel]').forEach(box => {
  const track = $('.track', box), items = [...track.children];
  const [prev, next] = $$('[data-dir]', box), count = $('[data-count]', box);
  let i = 0, queued = false;
  const step = () => items[1].offsetLeft - items[0].offsetLeft;
  const update = () => {
    queued = false;
    const end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
    i = end ? items.length - 1 : Math.round(track.scrollLeft / step());
    count.textContent = `${i + 1} / ${items.length}`;
    prev.disabled = track.scrollLeft < 4;
    next.disabled = end;
  };
  track.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  [prev, next].forEach(b => b.addEventListener('click', () => {
    const smooth = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    track.scrollBy({ left: b.dataset.dir * step(), behavior: smooth ? 'smooth' : 'auto' });
  }));
  prev.disabled = true;
});

// Gallery viewer. Without JS the links simply open the large photo.
const box = $('.lightbox'), shots = $$('.bento a');
let at = 0;
const show = n => {
  at = (n + shots.length) % shots.length;
  const img = $('img', box), alt = $('img', shots[at]).alt;
  img.src = shots[at].href;
  img.alt = alt;
  $('p', box).textContent = alt;
};
shots.forEach((a, n) => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  show(n);
  box.showModal();
}));
box.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b ? b.dataset.lb === '0' : e.target === box) box.close();
  else if (b) show(at + +b.dataset.lb);
});
box.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') show(at + 1);
  if (e.key === 'ArrowLeft') show(at - 1);
});

// Google Maps is heavy, so it loads only when asked for
const map = $('.map');
$('a', map).addEventListener('click', e => {
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = map.dataset.map;
  f.title = 'Map showing Kavanad Road, Mala';
  f.allowFullscreen = true;
  map.replaceChildren(f);
});

// Booking form: composes an email in the visitor's own mail app
const form = $('form');
form.checkin.addEventListener('change', () => { form.checkout.min = form.checkin.value; });
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || 'Not provided'}\nCheck-in: ${d.checkin || 'Not specified'}\nCheck-out: ${d.checkout || 'Not specified'}\n\nMessage:\n${d.message}`;
  location.href = `mailto:talesofmala@gmail.com?subject=${encodeURIComponent('Booking Inquiry from ' + d.name)}&body=${encodeURIComponent(body)}`;
  $('.form-note').textContent = 'Your email app should open with the message ready to send. If it doesn’t, write to talesofmala@gmail.com or call us.';
});
