// Moved out of the page (22 Dec 2026) so the site can ban inline scripts (Content-Security-Policy).
(() => {
  const box = document.querySelector('.video-embed');
  box.querySelector('.video-play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.video + '?autoplay=1&rel=0';
    f.title = 'I-Cost product video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.replaceChildren(f);
    f.focus();
  });
})();
