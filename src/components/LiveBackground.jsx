import React, { useEffect, useRef } from 'react';

/**
 * LiveBackground Component
 * Renders an animated HTML5 canvas with drifting neon orange and emerald green
 * energy orbs, cyber mesh lines, and floating luminous particles.
 */
export default function LiveBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let width = 0;
    let height = 0;

    // Handle high-DPI scaling
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    // Dynamic glowing energy orbs (Orange and Emerald Green theme)
    const orbs = [
      {
        x: width * 0.2,
        y: height * 0.25,
        radius: Math.min(width, height) * 0.42,
        vx: 0.35,
        vy: 0.25,
        color: 'rgba(249, 115, 22, 0.22)', // Neon Orange
        targetColor: 'rgba(255, 107, 0, 0.25)'
      },
      {
        x: width * 0.8,
        y: height * 0.75,
        radius: Math.min(width, height) * 0.45,
        vx: -0.3,
        vy: -0.22,
        color: 'rgba(16, 185, 129, 0.22)', // Emerald Green
        targetColor: 'rgba(5, 150, 105, 0.25)'
      },
      {
        x: width * 0.5,
        y: height * 0.5,
        radius: Math.min(width, height) * 0.32,
        vx: 0.2,
        vy: -0.28,
        color: 'rgba(234, 88, 12, 0.16)', // Deep Amber/Orange
        targetColor: 'rgba(217, 119, 6, 0.18)'
      },
      {
        x: width * 0.15,
        y: height * 0.85,
        radius: Math.min(width, height) * 0.35,
        vx: -0.22,
        vy: 0.18,
        color: 'rgba(52, 211, 153, 0.15)', // Mint / Spring Green
        targetColor: 'rgba(16, 185, 129, 0.18)'
      }
    ];

    // Floating micro-particles (orange & green sparks)
    const PARTICLE_COUNT = 38;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.2 + 1,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: -Math.random() * 0.6 - 0.2,
      opacity: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.5 ? '#f97316' : '#10b981',
      pulse: Math.random() * Math.PI * 2
    }));

    let lastTime = performance.now();

    const render = (currentTime) => {
      const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // Base background
      ctx.fillStyle = '#060a0f';
      ctx.fillRect(0, 0, width, height);

      // Render drifting energy orbs with radial gradients
      orbs.forEach((orb) => {
        orb.x += orb.vx * 60 * delta;
        orb.y += orb.vy * 60 * delta;

        // Bounce gently inside boundary margins
        if (orb.x < -100 || orb.x > width + 100) orb.vx *= -1;
        if (orb.y < -100 || orb.y > height + 100) orb.vy *= -1;

        const grad = ctx.createRadialGradient(
          orb.x,
          orb.y,
          0,
          orb.x,
          orb.y,
          orb.radius
        );
        grad.addColorStop(0, orb.color);
        grad.addColorStop(0.5, orb.targetColor);
        grad.addColorStop(1, 'rgba(6, 10, 15, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Render floating cyber particles
      particles.forEach((p) => {
        p.x += p.speedX * 60 * delta;
        p.y += p.speedY * 60 * delta;
        p.pulse += delta * 2;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        const alpha = p.opacity * (0.7 + 0.3 * Math.sin(p.pulse));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    // Pause animation when page tab is hidden
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
      } else {
        lastTime = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    animId = requestAnimationFrame(render);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="live-background-container" aria-hidden="true">
      <canvas ref={canvasRef} className="live-background-canvas" />
      <div className="cyber-grid-overlay" />
    </div>
  );
}
