<template>
  <div class="fireworks-container">
    <canvas ref="fireworksCanvas" class="fireworks-canvas"></canvas>
    <div class="caption">
      <span class="heart">🎇</span>
      <span class="text">烟花秀-1518</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RomanticFireworks',
  data() {
    return {
      ctx: null,
      canvas: null,
      width: 0,
      height: 0,
      animationId: null,
      isRunning: true,

      particles: [],
      risingParticles: [],

      lastTime: 0,
      elapsed: 0,
      nextFireworkTime: 0,
      fireworkQueue: [],

      launchInterval: 850,
      waveId: 0,
    };
  },
  mounted() {
    this.initCanvas();
    this.startAnimation();
    window.addEventListener('resize', this.handleResize);
  },
  beforeDestroy() {
    this.stopAnimation();
    window.removeEventListener('resize', this.handleResize);
  },
  methods: {
    initCanvas() {
      this.canvas = this.$refs.fireworksCanvas;
      this.ctx = this.canvas.getContext('2d');
      this.resizeCanvas();
    },
    resizeCanvas() {
      if (!this.canvas) return;
      const container = this.canvas.parentElement;
      const cw = container.clientWidth;
      const ch = container.clientHeight;

      let width = cw;
      let height = cw * (16 / 9);
      if (height > ch) {
        height = ch;
        width = height * (9 / 16);
      }

      const dpr = window.devicePixelRatio || 1;
      this.canvas.width = width * dpr;
      this.canvas.height = height * dpr;
      this.canvas.style.width = width + 'px';
      this.canvas.style.height = height + 'px';

      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = width;
      this.height = height;

      this.ctx.fillStyle = '#0b0a1f';
      this.ctx.fillRect(0, 0, width, height);
    },
    handleResize() {
      this.resizeCanvas();
    },
    startAnimation() {
      this.isRunning = true;
      this.lastTime = performance.now();
      this.nextFireworkTime = this.lastTime + 300;
      this.animate();
    },
    stopAnimation() {
      this.isRunning = false;
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
        this.animationId = null;
      }
    },
    animate() {
      if (!this.isRunning) return;

      const now = performance.now();
      const dt = Math.min(now - this.lastTime, 50);
      this.lastTime = now;

      this.ctx.fillStyle = 'rgba(11, 10, 31, 0.18)';
      this.ctx.fillRect(0, 0, this.width, this.height);

      this.tickFireworks(now, dt);
      this.updateRisingParticles(dt);
      this.updateExplosionParticles(dt);

      this.animationId = requestAnimationFrame(() => this.animate());
    },

    tickFireworks(now, dt) {
      this.elapsed += dt;

      if (now >= this.nextFireworkTime && this.fireworkQueue.length === 0) {
        this.enqueueNextWave(now);
      }

      while (this.fireworkQueue.length && now >= this.fireworkQueue[0].time) {
        const job = this.fireworkQueue.shift();
        this.launchFirework(job);
      }

      if (this.fireworkQueue.length === 0 && now >= this.nextFireworkTime) {
        this.nextFireworkTime = now + this.launchInterval;
      }
    },

    enqueueNextWave(now) {
      this.waveId++;
      const count = this.waveId % 3 === 0 ? 3 : (this.waveId % 2 === 0 ? 2 : 1);

      const presetX = [0.30, 0.70, 0.50, 0.20, 0.80, 0.40, 0.60];
      // heightRatio 表示“距顶部的高度比例”，数值越小越靠上
      // 0.12~0.22 即绽放点在画面上方 12%~22% 处，留白少、位置高
      const presetHeightRatio = [0.15, 0.20, 0.12, 0.18, 0.14, 0.22, 0.16];

      const baseTime = now + this.launchInterval;
      for (let i = 0; i < count; i++) {
        const idx = (this.waveId * 3 + i) % presetX.length;
        const xRatio = presetX[idx];
        const heightRatio = presetHeightRatio[idx];

        this.fireworkQueue.push({
          time: baseTime + i * 260,
          xRatio,
          heightRatio,
          hue: this.pickHue(),
          size: 1.2 + Math.random() * 0.6,
        });
      }
      this.nextFireworkTime = baseTime + (count - 1) * 260 + this.launchInterval;
    },

    pickHue() {
      const ranges = [
        [330, 360], [0, 20],
        [270, 310],
        [30, 55],
        [190, 220],
      ];
      const range = ranges[Math.floor(Math.random() * ranges.length)];
      return range[0] + Math.random() * (range[1] - range[0]);
    },

    launchFirework(job) {
      const startX = this.width * job.xRatio;
      const startY = this.height;
      // 直接按高度比例计算目标点：0.15 即距顶部 15% 处
      const targetY = this.height * job.heightRatio;

      const speed = 3.2 + Math.random() * 1.2;
      const vy = -speed;
      const vx = (Math.random() - 0.5) * 0.4;

      const hue = job.hue;
      const color = `hsl(${hue}, 90%, 72%)`;

      this.risingParticles.push({
        x: startX,
        y: startY,
        vx,
        vy,
        size: 1.6 * job.size,
        color,
        hue,
        targetY,
        jobSize: job.size,
        trail: [],
      });
    },

    updateRisingParticles(dt) {
      const factor = dt / 16;
      for (let i = this.risingParticles.length - 1; i >= 0; i--) {
        const p = this.risingParticles[i];
        p.x += p.vx * factor;
        p.y += p.vy * factor;
        p.vy += 0.025 * factor;

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        if (p.y <= p.targetY || p.vy > -0.4) {
          this.createExplosion(p.x, p.y, p.hue, p.jobSize);
          this.risingParticles.splice(i, 1);
          continue;
        }

        for (let t = 0; t < p.trail.length; t++) {
          const tp = p.trail[t];
          const alpha = (t + 1) / p.trail.length * 0.5;
          this.ctx.save();
          this.ctx.globalAlpha = alpha;
          this.ctx.fillStyle = p.color;
          this.ctx.shadowColor = p.color;
          this.ctx.shadowBlur = 8;
          this.ctx.beginPath();
          this.ctx.arc(tp.x, tp.y, p.size * 0.6, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        }

        this.ctx.save();
        this.ctx.globalAlpha = 0.95;
        this.ctx.fillStyle = '#fff';
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = 16;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * 1.2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }
    },

    createExplosion(x, y, baseHue, sizeFactor = 1) {
      const count = Math.floor(36 + Math.random() * 18);
      const maxSpeed = 3.4 + Math.random() * 1.6;

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = maxSpeed * (0.4 + Math.random() * 0.6);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        const hue = baseHue + (Math.random() - 0.5) * 30;
        const color = `hsl(${hue}, 85%, ${68 + Math.random() * 22}%)`;
        const size = (1.2 + Math.random() * 2.2) * sizeFactor;

        this.particles.push({
          x, y, vx, vy,
          size,
          color,
          hue,
          life: 1.0,
          decay: 0.006 + Math.random() * 0.004,
        });
      }

      for (let i = 0; i < 6; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 2;
        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3.2 * sizeFactor,
          color: '#fff',
          hue: 0,
          life: 0.9,
          decay: 0.012,
        });
      }
    },

    updateExplosionParticles(dt) {
      const factor = dt / 16;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * factor;
        p.y += p.vy * factor;
        p.vy += 0.035 * factor;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.life -= p.decay * factor;

        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.life) * 0.9;
        this.ctx.fillStyle = p.color;
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = 14;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size * (0.4 + p.life * 0.6), 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }

      if (this.particles.length > 1200) {
        this.particles.splice(0, this.particles.length - 1200);
      }
    },
  },
};
</script>

<style scoped>
.fireworks-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;
  height: 100vh;
  background: radial-gradient(circle at 50% 65%, #1a1535 0%, #0b0a1f 70%);
  overflow: hidden;
  margin: 0;
  padding: 0;
}

.fireworks-canvas {
  display: block;
  margin: 0 auto;
  border-radius: 14px;
  box-shadow: 0 0 40px rgba(160, 120, 255, 0.25);
}

.caption {
  position: absolute;
  bottom: 8%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ffd9ec;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 18px;
  letter-spacing: 4px;
  text-shadow: 0 0 12px rgba(255, 150, 200, 0.8);
  pointer-events: none;
  user-select: none;
  animation: breathe 3.2s ease-in-out infinite;
}

.heart {
  color: #ff6b9d;
  font-size: 20px;
  text-shadow: 0 0 16px rgba(255, 100, 160, 0.9);
}

@keyframes breathe {
  0%, 100% { opacity: 0.65; transform: translateX(-50%) scale(1); }
  50% { opacity: 1; transform: translateX(-50%) scale(1.05); }
}

:global(body),
:global(html) {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background-color: #0b0a1f;
}
</style>