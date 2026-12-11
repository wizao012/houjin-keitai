const modelRail = document.querySelector('.meta-models');
const modelCards = Array.from(document.querySelectorAll('.meta-model'));
const dots = Array.from(document.querySelectorAll('.meta-dots button'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateModelDots() {
  const left = modelRail.getBoundingClientRect().left;
  const distances = modelCards.map(card => Math.abs(card.getBoundingClientRect().left - left));
  const active = distances.indexOf(Math.min(...distances));
  dots.forEach((dot, index) => dot.setAttribute('aria-current', String(index === active)));
}

if (modelRail && modelCards.length) {
  modelRail.addEventListener('scroll', updateModelDots, { passive: true });
  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      const offset = modelCards[index].getBoundingClientRect().left - modelRail.getBoundingClientRect().left;
      modelRail.scrollBy({ left: offset, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    });
  });
}

document.querySelectorAll('[data-model]').forEach(link => {
  link.addEventListener('click', () => {
    const field = document.getElementById('message');
    const line = '希望機種：' + link.dataset.model;
    const current = field.value.split('\n');
    const existing = current.findIndex(text => text.startsWith('希望機種：'));
    if (existing < 0) {
      field.value = [line, field.value].filter(Boolean).join('\n');
    } else {
      current[existing] = line;
      field.value = current.join('\n');
    }
  });
});
