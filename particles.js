// ====================================================
// 🌸 FLUID PARTICLE & PETAL PHYSICS ENGINE
// 60FPS high-dopamine interactive visual effects
// ====================================================

class ParticleEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.width = 0;
    this.height = 0;
    this.particles = [];
    this.petals = [];
    this.isRunning = false;
    this.lastTime = performance.now();
    this.petalDensity = window.innerWidth < 600 ? 10 : 14; // lightweight on mobile
  }

  init(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();

    window.addEventListener('resize', () => this.resize());
    this.bindTouchTrails();

    // Pre-populate background gentle petals
    for (let i = 0; i < this.petalDensity; i++) {
      this.petals.push(this.createPetal(true));
    }

    this.start();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);
  }

  bindTouchTrails() {
    let lastTrailTime = 0;
    const handleMove = (x, y) => {
      const now = performance.now();
      // Throttle trail spawning to at most once every 45ms to eliminate any CPU lag
      if (now - lastTrailTime < 45) return;
      lastTrailTime = now;
      if (this.particles.length < 35) {
        this.particles.push(this.createTouchParticle(x, y));
      }
    };

    window.addEventListener('pointermove', (e) => handleMove(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  createTouchParticle(x, y) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.5 + Math.random() * 2.5;
    const isHeart = Math.random() > 0.4;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      size: isHeart ? 10 + Math.random() * 8 : 3 + Math.random() * 4,
      alpha: 1,
      decay: 0.02 + Math.random() * 0.025,
      color: ['#ff6b9d', '#ff9ebb', '#ffd166', '#ff4d6d', '#f72585'][Math.floor(Math.random() * 5)],
      isHeart,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.1
    };
  }

  createPetal(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -30,
      size: 10 + Math.random() * 14,
      vy: 1.2 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 1.2,
      oscAmp: 1.5 + Math.random() * 2.5,
      oscSpeed: 0.02 + Math.random() * 0.03,
      oscPhase: Math.random() * Math.PI * 2,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      vRotX: 0.01 + Math.random() * 0.02,
      vRotY: 0.01 + Math.random() * 0.025,
      vRotZ: 0.005 + Math.random() * 0.015,
      color: ['#ffb7c5', '#ff94b8', '#ff70a6', '#ffaec0', '#fff0f3'][Math.floor(Math.random() * 5)],
      opacity: 0.75 + Math.random() * 0.25
    };
  }

  // Grand celebration explosion
  burstConfetti(originX = this.width / 2, originY = this.height / 2, count = 70) {
    if (window.soundEngine) window.soundEngine.playCheer();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      this.particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 8 + Math.random() * 12,
        alpha: 1,
        decay: 0.008 + Math.random() * 0.014,
        color: ['#ff4d6d', '#ff758f', '#ffb3c1', '#ffd166', '#a2d2ff', '#b5179e', '#fff'][Math.floor(Math.random() * 7)],
        isHeart: Math.random() > 0.35,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2
      });
    }
  }

  // Intense romantic flower shower
  triggerFlowerShower(extraCount = 35) {
    if (window.soundEngine) window.soundEngine.playBloom();
    for (let i = 0; i < extraCount; i++) {
      this.petals.push(this.createPetal(false));
    }
  }

  drawHeart(ctx, x, y, size, color, alpha, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = color;
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(0, topCurveHeight);
    // top left curve
    ctx.bezierCurveTo(-size / 2, -topCurveHeight, -size, topCurveHeight / 3, 0, size);
    // top right curve
    ctx.bezierCurveTo(size, topCurveHeight / 3, size / 2, -topCurveHeight, 0, topCurveHeight);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPetal(ctx, p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotZ);
    // 3D flutter illusion
    const scaleX = Math.cos(p.rotX);
    const scaleY = Math.cos(p.rotY);
    ctx.scale(scaleX, scaleY);

    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;

    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.8, p.size * 0.5, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.8, p.size * 0.5, -p.size * 0.8, -p.size * 0.5, 0, -p.size);
    ctx.fill();

    // Soft petal center vein highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -p.size * 0.7);
    ctx.lineTo(0, p.size * 0.7);
    ctx.stroke();

    ctx.restore();
  }

  update() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Update Petals
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.oscPhase += p.oscSpeed;
      p.x += p.vx + Math.sin(p.oscPhase) * p.oscAmp;
      p.y += p.vy;

      p.rotX += p.vRotX;
      p.rotY += p.vRotY;
      p.rotZ += p.vRotZ;

      this.drawPetal(this.ctx, p);

      // Recycle petals or remove extras
      if (p.y > this.height + 40 || p.x < -40 || p.x > this.width + 40) {
        if (this.petals.length > this.petalDensity) {
          this.petals.splice(i, 1);
        } else {
          this.petals[i] = this.createPetal(false);
        }
      }
    }

    // 2. Update Interactive Particles / Confetti
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const part = this.particles[i];
      part.x += part.vx;
      part.y += part.vy;
      part.vy += 0.08; // subtle gravity
      part.alpha -= part.decay;
      part.rotation += part.vRot;

      if (part.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (part.isHeart) {
        this.drawHeart(this.ctx, part.x, part.y, part.size, part.color, part.alpha, part.rotation);
      } else {
        this.ctx.save();
        this.ctx.globalAlpha = part.alpha;
        this.ctx.fillStyle = part.color;
        this.ctx.beginPath();
        this.ctx.arc(part.x, part.y, part.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }
    }
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    const loop = () => {
      this.update();
      if (this.isRunning) {
        requestAnimationFrame(loop);
      }
    };
    requestAnimationFrame(loop);
  }
}

window.particleEngine = new ParticleEngine();
