(() => {
  const video = document.querySelector('#hero-video');
  const button = document.querySelector('#motion-toggle');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reduce.matches;
  let visible = true;
  video.muted = true;
  function sync() {
    const playing = !video.paused && !video.ended;
    button.classList.toggle('is-playing', playing);
    button.textContent = playing ? '停止' : '再生';
    button.setAttribute('aria-label', playing ? '動画を一時停止' : '動画を再生');
  }
  function update() {
    if (wanted && visible && !document.hidden) {
      video.play().catch(sync);
    } else {
      video.pause();
    }
  }
  button.addEventListener('click', () => {
    wanted = video.paused;
    video.autoplay = wanted;
    update();
  });
  for (const event of ['play', 'playing', 'pause', 'ended']) video.addEventListener(event, sync);
  video.addEventListener('error', () => {
    button.hidden = true;
    video.hidden = true;
    video.style.display = 'none';
    const cover = document.createElement('img');
    cover.src = video.poster;
    cover.alt = '社員のスマホ、まとめてお任せ！';
    cover.style.cssText = 'display:block;width:100%;max-height:calc(100svh - 163px);object-fit:contain';
    video.after(cover);
  }, {once: true});
  document.addEventListener('visibilitychange', update);
  window.addEventListener('pageshow', update);
  if (reduce.addEventListener) reduce.addEventListener('change', () => {
    wanted = !reduce.matches;
    video.autoplay = wanted;
    update();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(video);
  }
  sync();
  button.hidden = false;
  video.autoplay = wanted;
  update();
})();
