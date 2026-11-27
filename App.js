(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [...document.querySelectorAll('.scene')].map((scene) => ({
    element: scene,
    layers: [...scene.querySelectorAll('.parallax')],
  }));
  const progressBar = document.querySelector('.scroll-progress span');
  let frameQueued = false;

  function updateExperience() {
    frameQueued = false;
    const pageRange = document.documentElement.scrollHeight - window.innerHeight;
    const scrollFraction = pageRange > 0 ? window.scrollY / pageRange : 0;
    progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollFraction))})`;

    if (!reducedMotion.matches) {
      for (const scene of scenes) {
        const bounds = scene.element.getBoundingClientRect();
        const localScroll = Math.min(bounds.height, Math.max(0, -bounds.top));
        for (const layer of scene.layers) {
          const speed = Number(layer.dataset.speed) || 0;
          layer.style.setProperty('--py', `${-(localScroll * speed).toFixed(1)}px`);
        }
      }
    }
  }

  function requestUpdate() {
    if (!frameQueued) {
      frameQueued = true;
      window.requestAnimationFrame(updateExperience);
    }
  }

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.18, rootMargin: '0px 0px -4% 0px' });

    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  reducedMotion.addEventListener?.('change', requestUpdate);
  requestUpdate();
})();
