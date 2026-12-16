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
  // Pages can respond to a two-byte probe with the whole file. Reuse
  // that response as a seekable local object instead of downloading twice.
  let sourceReady = false;
  let preparing = false;
  async function prepare() {
    if (preparing) return;
    preparing = true;
    const url = video.getAttribute('src');
    try {
      const result = await fetch(url, {headers: {Range: 'bytes=0-1'}});
      if (result.status === 200) {
        const file = await result.blob();
        if (file.size > 2) video.src = URL.createObjectURL(file);
      }
    } catch {
      // Fall back to the original MP4 if the probe was blocked.
    }
    sourceReady = true;
    update();
  }
  function update() {
    if (wanted && visible && !document.hidden) {
      if (!sourceReady) {
        prepare();
        return;
      }
      video.autoplay = true;
      video.play().catch(sync);
    } else {
      video.autoplay = false;
      video.pause();
    }
  }
  button.addEventListener('click', () => {
    wanted = video.paused;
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
  update();
})();
