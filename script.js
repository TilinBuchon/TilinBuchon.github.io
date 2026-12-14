(() => {
  const startButton = document.getElementById('startButton');
  const intro = document.getElementById('intro');
  const audio = document.getElementById('birthdayAudio');
  const playPause = document.getElementById('playPause');
  const volume = document.getElementById('volume');
  const audioStatus = document.getElementById('audioStatus');
  const secret = document.getElementById('secret');
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let started = false;
  let particles = [];
  let rafId = null;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makeConfetti() {
    if (reduceMotion) return;
    resizeCanvas();
    const w = canvas.clientWidth, h = canvas.clientHeight;
    particles = Array.from({ length: Math.min(90, Math.floor(w / 8)) }, () => ({
      x: Math.random() * w, y: Math.random() * -h,
      size: 2 + Math.random() * 4, speed: .45 + Math.random() * 1.2,
      drift: (Math.random() - .5) * .55, spin: Math.random() * 6,
      color: ['#D4AF70', '#F4E8E5', '#720F32'][Math.floor(Math.random() * 3)]
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      particles.forEach(p => {
        p.y += p.speed; p.x += p.drift; p.spin += .025;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin);
        ctx.fillStyle = p.color; ctx.globalAlpha = .78;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.65);
        ctx.restore();
        if (p.y > canvas.clientHeight + 10) { p.y = -10; p.x = Math.random() * canvas.clientWidth; }
        if (p.x < -10) p.x = canvas.clientWidth + 10;
        if (p.x > canvas.clientWidth + 10) p.x = -10;
      });
      rafId = requestAnimationFrame(draw);
    };
    if (rafId) cancelAnimationFrame(rafId);
    draw();
  }

  async function startCelebration() {
    if (started) return;
    started = true;
    document.body.classList.add('lights-on');
    intro.classList.add('leaving');
    makeConfetti();
    audio.volume = Number(volume.value);
    try {
      await audio.play();
      audioStatus.textContent = 'Reproduciendo';
      playPause.setAttribute('aria-label', 'Pausar música');
      playPause.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
    } catch (error) {
      audioStatus.textContent = 'Audio no disponible';
      playPause.setAttribute('aria-label', 'Reintentar música');
      // La escena sigue funcionando aunque el archivo de audio no pueda reproducirse.
    }
    window.setTimeout(() => { intro.hidden = true; }, 1900);
  }

  startButton.addEventListener('click', startCelebration);
  playPause.addEventListener('click', async () => {
    if (audio.paused) {
      try {
        await audio.play();
        audioStatus.textContent = 'Reproduciendo';
        playPause.setAttribute('aria-label', 'Pausar música');
        playPause.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
      } catch (error) { audioStatus.textContent = 'No se pudo reproducir'; }
    } else {
      audio.pause();
      audioStatus.textContent = 'En pausa';
      playPause.setAttribute('aria-label', 'Reanudar música');
      playPause.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z"/></svg>';
    }
  });
  volume.addEventListener('input', () => { audio.volume = Number(volume.value); });
  audio.addEventListener('error', () => { audioStatus.textContent = 'Audio no disponible'; });
  audio.addEventListener('ended', () => {
    audioStatus.textContent = 'Música';
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        secret.classList.add('visible');
        observer.disconnect();
      }
    });
  }, { threshold: .35 });
  observer.observe(secret);

  window.addEventListener('resize', () => { if (started && !reduceMotion) resizeCanvas(); });
})();
