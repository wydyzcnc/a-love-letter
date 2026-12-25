<template>
  <div class="snow-christmas-container">
    <!-- 背景层：模拟雪地背景 -->
    <div class="snow-background"></div>

    <!-- 阶段一：雪花/雪玫瑰展示 -->
    <transition name="fade-scale" mode="out-in">
      <div v-if="!showGreeting" key="snow" class="snow-stage">
        <canvas ref="snowCanvas" class="snow-canvas"></canvas>
        <p class="snow-tip">❄️ 凝结冬日的美好 ❄️</p>
      </div>

      <!-- 阶段二：3秒后展示美女图片与祝福语 -->
      <div v-else key="greeting" class="greeting-stage">
        <div class="card-wrapper">
          <div class="image-box">
            <!-- 使用高质量圣诞/冬日氛围美女图片，可替换为您自己的本地图片 -->
            <img src="/static/zll/zll.jpg"
              alt="Christmas Beauty"
              class="beauty-img"
            />
            <div class="img-overlay"></div>
          </div>
          <div class="text-box">
            <h1 class="greeting-title">圣诞节快乐</h1>
            <p class="greeting-sub">Merry Christmas 🎄</p>
          </div>
        </div>
      </div>
    </transition>

    <!-- 飘雪点缀特效 -->
    <div class="floating-snowflakes">
      <span v-for="n in 15" :key="n" class="flake" :style="getFlakeStyle(n)">❄</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SnowChristmas',
  data() {
    return {
      showGreeting: false,
      timer: null
    };
  },
  mounted() {
    // 绘制雪玫瑰
    this.$nextTick(() => {
      this.drawSnowRose();
    });

    // 3秒后切换到美女图片和祝福语
    this.timer = setTimeout(() => {
      this.showGreeting = true;
    }, 3000);
  },
  beforeDestroy() {
    if (this.timer) {
      clearTimeout(this.timer);
    }
  },
  methods: {
    /**
     * 使用 Canvas 绘制逼真的层叠雪玫瑰（还原图片效果）
     */
    drawSnowRose() {
      const canvas = this.$refs.snowCanvas;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');

      // 适配高清屏
      const dpr = window.devicePixelRatio || 1;
      const size = Math.min(window.innerWidth * 0.75, 320);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.scale(dpr, dpr);

      const cx = size / 2;
      const cy = size / 2;

      ctx.clearRect(0, 0, size, size);

      // 绘制多层雪花瓣（从外到内）
      const layers = [
        { radius: 135, petals: 7, width: 65, angleOffset: 0.2, alpha: 0.95 },
        { radius: 110, petals: 6, width: 55, angleOffset: 0.7, alpha: 0.98 },
        { radius: 85, petals: 5, width: 48, angleOffset: 0.3, alpha: 1 },
        { radius: 60, petals: 5, width: 40, angleOffset: 0.9, alpha: 1 },
        { radius: 35, petals: 4, width: 32, angleOffset: 0.5, alpha: 1 }
      ];

      layers.forEach((layer, index) => {
        for (let i = 0; i < layer.petals; i++) {
          const angle = (i * (Math.PI * 2)) / layer.petals + layer.angleOffset;
          this.drawSnowPetal(ctx, cx, cy, layer.radius, layer.width, angle, index);
        }
      });

      // 绘制中心花蕊雪团
      const centerGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 24);
      centerGrad.addColorStop(0, '#ffffff');
      centerGrad.addColorStop(0.8, '#f0f6ff');
      centerGrad.addColorStop(1, 'rgba(220, 235, 255, 0)');
      ctx.fillStyle = centerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
    },

    /**
     * 绘制单片刻有冰晶质感的雪花瓣
     */
    drawSnowPetal(ctx, cx, cy, radius, width, angle, layerIndex) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // 花瓣路径（扇形波浪卷边）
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

      // 冰雪渐变填充
      const grad = ctx.createLinearGradient(radius * 0.3, 0, radius, 0);
      grad.addColorStop(0, 'rgba(240, 246, 255, 0.98)');
      grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.9, 'rgba(215, 230, 250, 0.9)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.85)');

      // 阴影增强立体层次
      ctx.shadowColor = 'rgba(140, 170, 210, 0.35)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;

      ctx.fillStyle = grad;
      ctx.fill();

      // 边缘冰霜结晶颗粒感
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = layerIndex < 2 ? 3 : 1.5;
      ctx.stroke();

      // 添加边缘细碎冰晶点
      ctx.fillStyle = '#ffffff';
      for (let j = 0; j < 12; j++) {
        const dotAngle = (Math.random() - 0.5) * 0.8;
        const dotRadius = radius * (0.85 + Math.random() * 0.15);
        const dx = Math.cos(dotAngle) * dotRadius;
        const dy = Math.sin(dotAngle) * dotRadius;
        ctx.beginPath();
        ctx.arc(dx, dy, Math.random() * 2.5 + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    },

    /**
     * 生成飘雪随机样式
     */
    getFlakeStyle(index) {
      const left = (index * 7.3) % 100;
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
    }
  }
};
</script>

<style scoped>
/* 容器基础样式：适配手机全屏 */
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

/* 模拟图片中的雪地自然背景 */
.snow-background {
  position: absolute;
  inset: 0;
  background: 
    radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.9) 0%, transparent 45%),
    radial-gradient(circle at 80% 70%, rgba(230, 242, 255, 0.85) 0%, transparent 50%),
    linear-gradient(160deg, #b8d0e8 0%, #dce9f7 45%, #9ab8d9 100%);
  filter: blur(2px);
  z-index: 1;
}

/* 阶段一：雪玫瑰舞台 */
.snow-stage {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.snow-canvas {
  filter: drop-shadow(0 12px 24px rgba(30, 65, 110, 0.28));
  animation: floatRose 3s ease-in-out infinite;
}

.snow-tip {
  margin-top: 18px;
  color: #ffffff;
  font-size: 15px;
  letter-spacing: 2px;
  text-shadow: 0 2px 6px rgba(50, 90, 140, 0.6);
  animation: pulseText 1.8s ease-in-out infinite;
}

/* 阶段二：美女图片与配文 */
.greeting-stage {
  position: relative;
  z-index: 2;
  width: 86%;
  max-width: 360px;
}

.card-wrapper {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 24px;
  padding: 14px;
  box-shadow: 0 20px 45px rgba(20, 55, 100, 0.25);
  text-align: center;
  animation: cardEnter 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.image-box {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.beauty-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s ease;
}

.img-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent 60%, rgba(15, 35, 65, 0.45) 100%);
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
  text-shadow: 0 2px 10px rgba(30, 75, 130, 0.55);
}

.greeting-sub {
  margin: 6px 0 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 2px;
}

/* 飘雪点缀 */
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
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.9);
  animation: fall linear infinite;
}

/* 动画过渡 */
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 0.6s ease;
}

.fade-scale-enter,
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.85);
}

@keyframes floatRose {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-10px) rotate(2deg); }
}

@keyframes pulseText {
  0%, 100% { opacity: 0.75; }
  50% { opacity: 1; }
}

@keyframes cardEnter {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.92);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes fall {
  0% {
    transform: translateY(0) rotate(0deg);
  }
  100% {
    transform: translateY(105vh) rotate(360deg);
  }
}

/* 移动端小屏适配 */
@media screen and (max-width: 375px) {
  .greeting-title {
    font-size: 24px;
  }
  .card-wrapper {
    padding: 10px;
  }
}
</style>