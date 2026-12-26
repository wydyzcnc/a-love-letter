<template>
  <div class="snow-christmas-container">
    <!-- 动态氛围背景 -->
    <div
      class="snow-background"
      :style="{ filter: `blur(2px) hue-rotate(${bgHueRotate}deg)` }"
    ></div>

    <!-- 渐变前提示弹框 -->
    <transition name="pop-tip">
      <div v-if="showPreTip" class="pre-tip-modal">
        <div class="pre-tip-content">
          <span class="tip-icon">❄️</span>
          <p class="tip-text">玫瑰花颜色即将发生变化~</p>
          <span class="tip-icon"></span>
        </div>
      </div>
    </transition>

    <!-- 阶段一：雪玫瑰展示 -->
    <transition name="fade-scale" mode="out-in">
      <div v-if="!showGreeting" key="snow" class="snow-stage">
        <canvas ref="snowCanvas" class="snow-canvas"></canvas>
        <p class="snow-tip" :style="{ color: snowTipColor }">
        💌 周老师，这花花好看不~ 
        </p>
      </div>

      <!-- 阶段二：圣诞弹框 + 圆筒旋转切换美女图 -->
      <div v-else key="greeting" class="greeting-stage">
        <div class="christmas-modal">
          <div class="card-wrapper">
            <!-- 圆筒旋转切换图片容器 -->
            <div class="image-box">
              <div
                class="cylinder"
                :style="{ transform: `rotateY(${-currentIndex * 90}deg)` }"
              >
                <div
                  v-for="(item, idx) in beautyList"
                  :key="idx"
                  class="cylinder-face"
                  :style="{ transform: `rotateY(${idx * 90}deg) translateZ(160px)` }"
                >
                  <img :src="item.url" :alt="item.alt" class="beauty-img" />
                  <div class="face-tint" :style="{ background: item.theme.overlay }"></div>
                </div>
              </div>

              <!-- 圣诞角标（无光晕） -->
              <div class="corner-badge" :style="{ background: currentTheme.accent }">
                🎅 {{ currentTheme.tag }}
              </div>
            </div>

            <div class="text-box">
              <h1 class="greeting-title">圣诞节快乐</h1>
              <p class="greeting-sub" :style="{ color: currentTheme.accent }">
                Merry Christmas 🎄✨
              </p>

              <div class="dots">
                <span
                  v-for="(item, idx) in beautyList"
                  :key="idx"
                  class="dot"
                  :class="{ active: idx === currentIndex }"
                  :style="{
                    background: idx === currentIndex ? currentTheme.accent : 'rgba(255,255,255,0.45)'
                  }"
                ></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- 雪花与圣诞元素：避开美女图片区域 -->
    <div class="floating-snowflakes">
      <span
        v-for="n in 20"
        :key="'flake-' + n"
        class="flake"
        :style="getFlakeStyle(n)"
      >❄</span>
      <span
        v-for="n in 10"
        :key="'xmas-' + n"
        class="xmas-falling"
        :style="getXmasFallStyle(n)"
      >{{ xmasIcons[n % xmasIcons.length] }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SnowChristmas',
  data() {
    return {
      showPreTip: true,
      showGreeting: false,
      snowProgress: 0,
      snowTipColor: '#ffffff',
      bgHueRotate: 0,
      timers: [],
      rafId: null,
      canvasInited: false,

      currentIndex: 0,
      xmasIcons: ['🎄', '❤️', '⭐', '🎁', '🍬', '🎅', '💖', '⛄'],

      beautyList: [
        {
          url: '/static/zll/zll01.jpg',
          alt: 'Winter Beauty 1',
          theme: {
            tag: 'ICE BLUE',
            accent: '#7dd3fc',
            overlay: 'rgba(12, 74, 110, 0.25)'
          }
        },
        {
          url: '/static/zll/zll02.jpg',
          alt: 'Winter Beauty 2',
          theme: {
            tag: 'ROSE GOLD',
            accent: '#fda4af',
            overlay: 'rgba(136, 19, 55, 0.25)'
          }
        },
        {
          url: '/static/zll/zll03.jpg',
          alt: 'Winter Beauty 3',
          theme: {
            tag: 'AURORA PURPLE',
            accent: '#c4b5fd',
            overlay: 'rgba(76, 29, 149, 0.25)'
          }
        },
        {
          url: '/static/zll/zll04.jpg',
          alt: 'Winter Beauty 4',
          theme: {
            tag: 'EMERALD',
            accent: '#6ee7b7',
            overlay: 'rgba(6, 78, 59, 0.25)'
          }
        }
      ]
    };
  },
  computed: {
    currentTheme() {
      return this.beautyList[this.currentIndex].theme;
    }
  },
  mounted() {
    const tipTimer = setTimeout(() => {
      this.showPreTip = false;
    }, 3500);
    this.timers.push(tipTimer);

    const switchTimer = setTimeout(() => {
      this.showGreeting = true;
      this.startImageCarousel();
    }, 2500 + 3000 + 1000);
    this.timers.push(switchTimer);

    this.$nextTick(() => {
      requestAnimationFrame(() => {
        this.startSnowRoseAnimation();
      });
    });
  },
  beforeDestroy() {
    this.timers.forEach((t) => {
      clearTimeout(t);
      clearInterval(t);
    });
    if (this.rafId) cancelAnimationFrame(this.rafId);
  },
  methods: {
    initCanvas() {
      const canvas = this.$refs.snowCanvas;
      if (!canvas) return null;
      const dpr = window.devicePixelRatio || 1;
      const size = 320;
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      this.canvasInited = true;
      return { ctx: canvas.getContext('2d'), dpr, size };
    },

    startSnowRoseAnimation() {
      const init = this.initCanvas();
      if (!init) return;
      const { ctx, dpr, size } = init;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.drawSnowRose(ctx, size, 0);

      const startDelay = setTimeout(() => {
        const duration = 3000;
        const startTime = performance.now();

        const animate = (now) => {
          const elapsed = now - startTime;
          this.snowProgress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - this.snowProgress, 2);

          this.bgHueRotate = eased * 28;
          // this.snowTipColor = this.lerpColor([255, 255, 255], [176, 224, 255], eased);

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          this.drawSnowRose(ctx, size, eased);

          if (this.snowProgress < 1 && !this.showGreeting) {
            this.rafId = requestAnimationFrame(animate);
          }
        };
        this.rafId = requestAnimationFrame(animate);
      }, 2500);

      this.timers.push(startDelay);
    },

    drawSnowRose(ctx, size, t = 0) {
      const cx = size / 2;
      const cy = size / 2;
      ctx.clearRect(0, 0, size, size);

      const layers = [
        { radius: 135, petals: 7, width: 65, angleOffset: 0.2 },
        { radius: 110, petals: 6, width: 55, angleOffset: 0.7 },
        { radius: 85, petals: 5, width: 48, angleOffset: 0.3 },
        { radius: 60, petals: 5, width: 40, angleOffset: 0.9 },
        { radius: 35, petals: 4, width: 32, angleOffset: 0.5 }
      ];

      layers.forEach((layer, index) => {
        for (let i = 0; i < layer.petals; i++) {
          const angle = (i * (Math.PI * 2)) / layer.petals + layer.angleOffset;
          this.drawSnowPetal(ctx, cx, cy, layer.radius, layer.width, angle, index, t);
        }
      });

      const cInner = this.lerpColor([255, 255, 255], [210, 238, 255], t);
      const cMid = this.lerpColor([235, 245, 255], [165, 218, 255], t);
      const centerGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      centerGrad.addColorStop(0, cInner);
      centerGrad.addColorStop(0.8, cMid);
      centerGrad.addColorStop(1, 'rgba(150, 210, 255, 0)');
      ctx.fillStyle = centerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    },

    drawSnowPetal(ctx, cx, cy, radius, width, angle, layerIndex, t) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      ctx.beginPath();
      ctx.moveTo(radius * 0.25, 0);
      ctx.bezierCurveTo(
        radius * 0.45, -width * 0.85,
        radius * 0.95, -width * 0.65,
        radius, -width * 0.1
      );
      ctx.quadraticCurveTo(radius * 1.05, 0, radius, width * 0.1);
      ctx.bezierCurveTo(
        radius * 0.95, width * 0.65,
        radius * 0.45, width * 0.85,
        radius * 0.25, 0
      );
      ctx.closePath();

      const cStart = this.lerpColor([240, 246, 255], [168, 220, 255], t);
      const cMid = this.lerpColor([255, 255, 255], [205, 236, 255], t);
      const cEnd = this.lerpColor([215, 230, 250], [130, 200, 255], t);

      const grad = ctx.createLinearGradient(radius * 0.3, 0, radius, 0);
      grad.addColorStop(0, `${cStart}`);
      grad.addColorStop(0.6, `${cMid}`);
      grad.addColorStop(0.9, `${cEnd}`);
      grad.addColorStop(1, `${cMid}`);

      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = this.lerpColorStr([255, 255, 255], [185, 228, 255], t, 0.96);
      ctx.lineWidth = layerIndex < 2 ? 3 : 1.5;
      ctx.stroke();

      ctx.fillStyle = this.lerpColor([255, 255, 255], [220, 244, 255], t);
      const seed = layerIndex * 13 + radius;
      for (let j = 0; j < 12; j++) {
        const dotAngle = (Math.sin(seed + j) * 0.5) * 0.8;
        const dotRadius = radius * (0.85 + (Math.cos(seed * j) + 1) * 0.075);
        const dx = Math.cos(dotAngle) * dotRadius;
        const dy = Math.sin(dotAngle) * dotRadius;
        ctx.beginPath();
        ctx.arc(dx, dy, (j % 3) * 0.8 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    /**
     * 圆筒慢速旋转切换下一张
     */
    startImageCarousel() {
      const interval = setInterval(() => {
        this.currentIndex = (this.currentIndex + 1) % this.beautyList.length;
      }, 4000);
      this.timers.push(interval);
    },

    lerpColor(c1, c2, t) {
      const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
      const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
      const b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
      return `rgb(${r}, ${g}, ${b})`;
    },
    lerpColorStr(c1, c2, t, alpha = 1) {
      const r = Math.round(c1[0] + (c2[0] - c1[0]) * t);
      const g = Math.round(c1[1] + (c2[1] - c1[1]) * t);
      const b = Math.round(c1[2] + (c2[2] - c1[2]) * t);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    },

    /**
     * 雪花飘落：避开中间卡片区域（左右两侧分布）
     */
    getFlakeStyle(index) {
      const isLeft = index % 2 === 0;
      const left = isLeft
        ? (index * 5.3) % 22
        : 78 + ((index * 5.3) % 22);
      const duration = 5 + (index % 5) * 2;
      const delay = (index % 5) * 1.2;
      const size = 10 + (index % 4) * 6;
      const opacity = 0.4 + (index % 4) * 0.15;
      return {
        left: `${left}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        fontSize: `${size}px`,
        opacity: opacity
      };
    },

    /**
     * 圣诞元素飘落：严格限制在左右两侧走廊，避开美女图片
     */
    getXmasFallStyle(index) {
      const isLeft = index % 2 === 0;
      const left = isLeft
        ? (index * 4.7) % 20
        : 80 + ((index * 4.7) % 20);
      const duration = 6 + (index % 4) * 1.8;
      const delay = (index % 5) * 1.5;
      const size = 20 + (index % 3) * 6;
      return {
        left: `${left}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        fontSize: `${size}px`
      };
    }
  }
};
</script>

<style scoped>
.snow-christmas-container {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  user-select: none;
}

.snow-background {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.9) 0%, transparent 45%),
    radial-gradient(circle at 80% 70%, rgba(210, 235, 255, 0.88) 0%, transparent 50%),
    linear-gradient(160deg, #9cc0e4 0%, #cfe5fb 45%, #7eaad6 100%);
  transition: filter 1.2s ease;
  z-index: 1;
}

.pre-tip-modal {
  position: absolute;
  top: 12%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  width: 82%;
  max-width: 320px;
}

.pre-tip-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 18px;
  background: rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.65);
  border-radius: 999px;
  box-shadow: 0 10px 24px rgba(30, 90, 160, 0.18);
}

.tip-text {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 1px;
  text-shadow: 0 1px 4px rgba(30, 80, 140, 0.35);
}

.tip-icon {
  font-size: 18px;
}

.pop-tip-enter-active,
.pop-tip-leave-active {
  transition: all 0.5s ease;
}
.pop-tip-enter,
.pop-tip-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-20px) scale(0.88);
}

.snow-stage {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.snow-canvas {
  display: block;
  filter: drop-shadow(0 8px 16px rgba(40, 110, 190, 0.25));
  animation: floatRose 3s ease-in-out infinite;
}

.snow-tip {
  margin-top: 18px;
  font-size: 15px;
  letter-spacing: 2px;
  text-shadow: 0 2px 6px rgba(50, 110, 180, 0.4);
}

.greeting-stage {
  position: relative;
  z-index: 2;
  width: 88%;
  max-width: 360px;
}

.christmas-modal {
  position: relative;
}

.card-wrapper {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 24px;
  padding: 14px;
  text-align: center;
  box-shadow: 0 14px 36px rgba(20, 55, 100, 0.22);
  animation: cardEnter 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  overflow: hidden;
}

.image-box {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
  perspective: 1200px;
  background: #0f2742;
}

.cylinder {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 1.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.cylinder-face {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  overflow: hidden;
  border-radius: 16px;
}

.beauty-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.face-tint {
  position: absolute;
  inset: 0;
  transition: background 0.8s ease;
  pointer-events: none;
}

.corner-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: 1px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
  transition: background 0.8s ease;
  z-index: 3;
}

.text-box {
  padding: 18px 8px 10px;
}

.greeting-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 4px;
}

.greeting-sub {
  margin: 6px 0 0;
  font-size: 14px;
  letter-spacing: 2px;
  transition: color 0.8s ease;
}

.dots {
  margin-top: 12px;
  display: flex;
  justify-content: center;
  gap: 8px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transition: all 0.6s ease;
  transform: scale(0.9);
}

.dot.active {
  transform: scale(1.2);
}

.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}
.fade-scale-enter,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.82);
}

.floating-snowflakes {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 3;
  overflow: hidden;
}

.flake {
  position: absolute;
  top: -30px;
  color: #ffffff;
  text-shadow: 0 0 4px rgba(255, 255, 255, 0.6);
  animation: fall linear infinite;
}

/* 圣诞元素随雪花飘落，无发光脉冲 */
.xmas-falling {
  position: absolute;
  top: -50px;
  animation: xmasFall linear infinite;
  pointer-events: none;
}

@keyframes floatRose {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(2deg); }
}

@keyframes cardEnter {
  0% { opacity: 0; transform: translateY(30px) scale(0.9); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

@keyframes fall {
  0% { transform: translateY(0) rotate(0deg); }
  100% { transform: translateY(105vh) rotate(360deg); }
}

@keyframes xmasFall {
  0% {
    transform: translateY(0) rotate(0deg) scale(0.9);
    opacity: 0;
  }
  10% { opacity: 0.95; }
  90% { opacity: 0.95; }
  100% {
    transform: translateY(108vh) rotate(320deg) scale(1.05);
    opacity: 0;
  }
}

@media screen and (max-width: 375px) {
  .greeting-title { font-size: 24px; }
  .card-wrapper { padding: 10px; }
  .tip-text { font-size: 13px; }
}
</style>