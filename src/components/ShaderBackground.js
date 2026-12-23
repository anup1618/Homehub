/**
 * Renders a restrained, static matte architectural backdrop instead of a heavy
 * looping neon shader. Redraws only when the viewport changes size.
 */
export function initShaderBackground(canvasId = 'shader-bg-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return () => {};

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  function draw() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#121110';
    ctx.fillRect(0, 0, w, h);

    // Subtle warm vignette from top center
    const grad = ctx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, h * 0.35, Math.max(w, h) * 0.8);
    grad.addColorStop(0, 'rgba(198, 165, 110, 0.045)');
    grad.addColorStop(0.5, 'rgba(24, 23, 21, 0.18)');
    grad.addColorStop(1, 'rgba(10, 9, 8, 0.45)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  draw();
  window.addEventListener('resize', draw);

  return () => {
    window.removeEventListener('resize', draw);
  };
}
