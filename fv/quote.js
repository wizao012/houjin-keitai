// Keep the request visible and editable, and preserve notes the visitor already wrote.
const request = document.querySelector('#message');
const choice = document.querySelector('#chosen-model');
const options = document.querySelector('.extra');
function showSelection() {
  const lines = request.value.split('\n').filter(line => /^(希望機種：|同時見積もり：)/.test(line));
  choice.textContent = lines.join('\n');
  choice.hidden = !lines.length;
}
document.querySelectorAll('[data-model], #office-link').forEach(link => {
  link.addEventListener('click', () => {
    const model = link.dataset.model;
    const prefix = model ? '希望機種：' : '同時見積もり：';
    const lines = request.value.split('\n').filter(line => !line.startsWith(prefix));
    const line = prefix + (model || 'オフィスの通信サービスも相談希望');
    request.value = [line, lines.join('\n')].filter(Boolean).join('\n');
    options.open = true;
    showSelection();
  });
});
request.addEventListener('input', showSelection);
window.addEventListener('pageshow', showSelection);

// The slide in the center is the selected model, regardless of input method.
(() => {
  const rail = document.querySelector('.catalog-rail');
  const controls = document.querySelector('.catalog-controls');
  const dots = controls.querySelector('.catalog-dots');
  const slides = Array.from(rail.children);
  const status = document.querySelector('.current-model');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  const names = slides.map(slide => slide.querySelector('[data-model]').dataset.model);

  function offset(slide) {
    const r = rail.getBoundingClientRect(), s = slide.getBoundingClientRect();
    return s.left + s.width / 2 - r.left - r.width / 2;
  }
  function update() {
    const distances = slides.map(slide => Math.abs(offset(slide)));
    const current = distances.indexOf(Math.min(...distances));
    if (current === active) return;
    active = current;
    Array.from(dots.children).forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === active));
    });
    status.textContent = (active + 1) + ' / ' + slides.length + '　' + names[active];
  }
  function go(index) {
    const next = (index + slides.length) % slides.length;
    const delta = offset(slides[next]);
    if (Math.abs(delta) > 1) rail.scrollTo({left:rail.scrollLeft + delta,behavior:reduce.matches ? 'instant' : 'smooth'});
  }
  names.forEach((name, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name + 'を表示');
    button.setAttribute('aria-controls', rail.id);
    button.addEventListener('click', () => go(i));
    dots.append(button);
  });
  controls.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => go(active + Number(button.dataset.step)));
  });
  rail.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    if (document.activeElement !== rail) rail.focus({preventScroll:true});
    go(event.key === 'Home' ? 0 : event.key === 'End' ? slides.length-1 : active + (event.key === 'ArrowRight' ? 1 : -1));
  });
  rail.addEventListener('focusin', event => {
    const slide = event.target.closest('.product');
    if (!slide || !event.target.matches(':focus-visible')) return;
    const delta = offset(slide);
    if (Math.abs(delta) > 1) rail.scrollTo({left:rail.scrollLeft + delta,behavior:'instant'});
  });
  rail.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  controls.hidden = false;
  update();
})();
