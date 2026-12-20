const contents = document.querySelector('.contents');
const toggle = contents.querySelector('button');
const list = contents.querySelector('ol');
const links = [...list.querySelectorAll('a')];
const headings = links.map(link => document.getElementById(link.hash.slice(1)));
const mobile = matchMedia('(max-width: 51.999rem)');
let current = -1;
let frame = 0;

// Scroll only the directory when the reading position exceeds its visible rows.
function revealCurrent() {
  const panel = mobile.matches ? list : contents;
  if (current < 0 || panel.scrollHeight <= panel.clientHeight) return;
  const row = links[current].getBoundingClientRect();
  const bounds = panel.getBoundingClientRect();
  if (row.top < bounds.top) panel.scrollTop += row.top - bounds.top - 6;
  else if (row.bottom > bounds.bottom) panel.scrollTop += row.bottom - bounds.bottom + 6;
}

function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? '收起目录' : '目录';
  if (open) revealCurrent();
}

function update() {
  frame = 0;
  // The reading line sits near the top, below the mobile directory control.
  const line = Math.max(60, Math.min(innerHeight * .18, 128));
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
  const next = atEnd ? headings.length - 1 :
    headings.findLastIndex(heading => heading.getBoundingClientRect().top <= line);
  if (next === current) return;
  if (current >= 0) links[current].removeAttribute('aria-current');
  current = next;
  if (current >= 0) {
    links[current].setAttribute('aria-current', 'location');
    revealCurrent();
  }
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(update);
}

contents.classList.add('enhanced');
toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') === 'false'));
list.addEventListener('click', event => {
  if (mobile.matches && event.target.closest('a')) setOpen(false);
});
document.addEventListener('click', event => {
  if (!mobile.matches || contents.contains(event.target)) return;
  setOpen(Boolean(event.target.closest('a[href="#contents"]')));
});
contents.addEventListener('focusout', event => {
  if (event.relatedTarget && !contents.contains(event.relatedTarget)) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    toggle.focus({preventScroll: true});
  }
});
mobile.addEventListener('change', () => setOpen(false));
addEventListener('scroll', scheduleUpdate, {passive: true});
addEventListener('resize', scheduleUpdate);
addEventListener('pageshow', scheduleUpdate);
addEventListener('hashchange', scheduleUpdate);
update();
