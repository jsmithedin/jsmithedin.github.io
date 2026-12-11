// Home page effects: the posting waveform and the triad consensus boot sequence.
(function () {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Linear interpolation across the activity array for x in [0, 1].
  function interp(values, x) {
    if (values.length < 2) return values[0] || 0;
    const p = x * (values.length - 1);
    const i = Math.floor(p);
    const j = Math.min(i + 1, values.length - 1);
    return values[i] + (values[j] - values[i]) * (p - i);
  }

  function initWaveform(canvas) {
    let activity;
    try {
      activity = JSON.parse(canvas.dataset.activity || "[]").map(Number);
    } catch (e) {
      activity = [];
    }
    const peak = Math.max(1, ...activity);
    const amp = (x) => 0.15 + (0.85 * interp(activity, x)) / peak;
    const ctx = canvas.getContext("2d");
    let t = 0;
    let visible = true;
    let frame = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }

    function draw() {
      const w = canvas.width;
      const h = canvas.height;
      const mid = h / 2;
      const dpr = window.devicePixelRatio || 1;
      ctx.clearRect(0, 0, w, h);

      // centre line and one tick per month
      ctx.strokeStyle = "rgba(240, 135, 36, 0.12)";
      ctx.lineWidth = dpr;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      for (let i = 1; i < 12; i++) {
        const x = (i * w) / 12;
        ctx.moveTo(x, mid - 4 * dpr);
        ctx.lineTo(x, mid + 4 * dpr);
      }
      ctx.stroke();

      // reference carrier
      ctx.strokeStyle = "rgba(94, 227, 155, 0.35)";
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = mid + Math.sin((x / w) * 18 + t * 0.6) * h * 0.18;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();

      // signal: amplitude follows posts per month
      ctx.shadowColor = "rgba(240, 135, 36, 0.7)";
      ctx.shadowBlur = 8 * dpr;
      ctx.strokeStyle = "#f08724";
      ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const nx = x / w;
        const y =
          mid +
          Math.sin(nx * 18 + t) * h * 0.42 * amp(nx) +
          Math.sin(nx * 61 + t * 2.3) * h * 0.04;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    function tick() {
      frame = null;
      draw();
      t += 0.03;
      schedule();
    }

    function schedule() {
      if (!reducedMotion && visible && !document.hidden && frame === null) {
        frame = requestAnimationFrame(tick);
      }
    }

    resize();
    draw();
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        resize();
        draw();
      }).observe(canvas);
    }
    if (reducedMotion) return;

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        schedule();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", schedule);
    schedule();
  }

  function bootTriad(el) {
    if (reducedMotion) return;
    const nodes = el.querySelectorAll(".triad-node");
    el.classList.add("is-booting");
    nodes.forEach((node, i) => {
      setTimeout(() => node.classList.add("is-lit"), 500 * (i + 1));
    });
    setTimeout(() => el.classList.add("is-resolved"), 500 * (nodes.length + 1));
  }

  function init() {
    document.querySelectorAll(".waveform-canvas").forEach(initWaveform);
    document.querySelectorAll(".triad").forEach(bootTriad);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
