/**
 * 六屏全屏交互叙事主引擎
 * 严格遵循需求文档、Figma 原稿与导师修改意见实现：
 * 01. 多重隐藏面孔像素笔触丝滑变形画布（融合水平版书籍封面与五官辨识交互）
 * 02. 真实肖像到 Base64 字符串的粒子流扫描解构（致敬并超越 CodePen 粒子参考）
 * 03. Figma 1:1 构图还原 + 像素首字母星座视差 + 5位受访者丝滑详情面板
 * 04. 扁平表面搜索引擎与《盲人摸象》人性棱镜展开交互
 * 05. Figma 1:1 双色错位框 + 21张黑白双面 3D 翻转卡片（支持 21全景 与 7行3列 切换）
 * 06. 姓名实时 UTF-8 → 十进制 → 二进制可视化解码终端（融合 YouTube 参考）
 */

(function () {
  "use strict";

  const DATA = window.APP_DATA;
  const SAMPLES = window.PORTRAIT_SAMPLES || [];

  // 全局状态管理
  const state = {
    currentScreen: 0,
    totalScreens: 6,
    isTransitioning: false,
    lastWheelTime: 0,
    touchStartY: 0,
    touchStartX: 0,
    mouseX: window.innerWidth / 2,
    mouseY: window.innerHeight / 2
  };

  // DOM 缓存
  const track = document.getElementById("fullpageTrack");
  const screens = Array.from(document.querySelectorAll(".screen"));
  const railItems = Array.from(document.querySelectorAll(".rail-item"));
  const chapterIndicator = document.getElementById("chapterIndicator");
  const currentPageNum = document.getElementById("currentPageNum");
  const scrollProgressFill = document.getElementById("scrollProgressFill");

  /* ========================================================================
     1. 自定义磁性光标与视差指针系统
     ======================================================================== */
  function initCustomCursor() {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    const label = document.getElementById("cursorLabel");
    if (!dot || !ring) return;

    let ringX = state.mouseX;
    let ringY = state.mouseY;

    window.addEventListener("mousemove", (e) => {
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

      const hoverTarget = e.target.closest("[data-cursor], .person-card, .flip-card, .prism-record");
      if (hoverTarget) {
        ring.classList.add("is-expanded");
        let text = hoverTarget.getAttribute("data-cursor") || "";
        if (!text) {
          if (hoverTarget.classList.contains("person-card")) text = "STORY";
          else if (hoverTarget.classList.contains("flip-card")) text = "FLIP";
          else if (hoverTarget.classList.contains("prism-record")) text = "PEEL";
        }
        label.textContent = text;
      } else {
        ring.classList.remove("is-expanded");
        label.textContent = "";
      }
    }, { passive: true });

    function renderCursor() {
      ringX += (state.mouseX - ringX) * 0.16;
      ringY += (state.mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);
  }

  /* ========================================================================
     2. 全屏丝滑滚动导航引擎（含内部可滚动区域边界智能穿透保护）
     ======================================================================== */
  function goToScreen(index) {
    const clamped = Math.max(0, Math.min(state.totalScreens - 1, index));
    if (clamped === state.currentScreen || state.isTransitioning) return;

    state.isTransitioning = true;
    state.currentScreen = clamped;

    track.style.transform = `translate3d(0, -${clamped * 100}dvh, 0)`;

    screens.forEach((sec, idx) => {
      sec.classList.toggle("is-active", idx === clamped);
    });

    railItems.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === clamped);
    });

    const chapterText = screens[clamped].getAttribute("data-chapter") || "";
    chapterIndicator.textContent = chapterText;
    currentPageNum.textContent = String(clamped + 1).padStart(2, "0");
    scrollProgressFill.style.width = `${((clamped + 1) / state.totalScreens) * 100}%`;

    // 离开第3屏时自动收起访谈详情抽屉，保持界面清爽
    if (clamped !== 2) {
      closeDossier();
    }

    // 进入第4屏时触发全屏扁平计数器跳变与开场三维剥离演示
    if (clamped === 3 && window.triggerScreen4Entrance) {
      window.triggerScreen4Entrance();
    }

    // 进入第5屏时触发 21 张卡片三维落子后的开场对角线涟漪预演动效
    if (clamped === 4 && window.triggerScreen5Entrance) {
      window.triggerScreen5Entrance();
    }

    // 进入第6屏时聚焦或触发一次打字脉冲动效
    if (clamped === 5 && window.triggerBinaryPulse) {
      window.triggerBinaryPulse();
    }

    setTimeout(() => {
      state.isTransitioning = false;
    }, 920);
  }

  // 检查事件目标内部是否存在尚未滚到顶/底的可滚动容器
  function canScrollInternally(target, deltaY) {
    let el = target;
    while (el && el !== document.body) {
      if (el.hasAttribute && el.hasAttribute("data-scrollable")) {
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight + 2) {
          if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 2) {
            return true;
          }
          if (deltaY < 0 && el.scrollTop > 2) {
            return true;
          }
        }
      }
      el = el.parentElement;
    }
    return false;
  }

  function initFullpageNavigation() {
    // 滚轮与触控板防抖切换
    window.addEventListener("wheel", (e) => {
      if (canScrollInternally(e.target, e.deltaY)) return;

      const now = Date.now();
      if (state.isTransitioning || now - state.lastWheelTime < 980) return;
      if (Math.abs(e.deltaY) < 22) return;

      state.lastWheelTime = now;
      if (e.deltaY > 0) {
        goToScreen(state.currentScreen + 1);
      } else {
        goToScreen(state.currentScreen - 1);
      }
    }, { passive: true });

    // 移动端触摸上下滑动手势
    let touchTarget = null;
    window.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      state.touchStartY = e.touches[0].clientY;
      state.touchStartX = e.touches[0].clientX;
      touchTarget = e.target;
    }, { passive: true });

    window.addEventListener("touchend", (e) => {
      if (!e.changedTouches.length) return;
      // 若手指正在拖动滑杆或输入框，不触发整屏翻页
      if (touchTarget && touchTarget.closest("input, #hiddenFaceCanvas, #base64Canvas")) {
        const dyCheck = state.touchStartY - e.changedTouches[0].clientY;
        if (touchTarget.closest("input") || Math.abs(dyCheck) < 75) return;
      }

      const dy = state.touchStartY - e.changedTouches[0].clientY;
      const dx = state.touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(dy) < 52 || Math.abs(dx) > Math.abs(dy)) return;
      if (canScrollInternally(touchTarget, dy)) return;

      if (dy > 0) goToScreen(state.currentScreen + 1);
      else goToScreen(state.currentScreen - 1);
    }, { passive: true });

    // 键盘方向键与数字键导航
    window.addEventListener("keydown", (e) => {
      if (document.activeElement && document.activeElement.tagName === "INPUT") {
        if (e.key === "Escape") document.activeElement.blur();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        goToScreen(state.currentScreen + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goToScreen(state.currentScreen - 1);
      } else if (e.key >= "1" && e.key <= "6") {
        goToScreen(Number(e.key) - 1);
      } else if (e.key === "Escape") {
        closeDossier();
      }
    });

    // 侧边栏与跳转按钮绑定
    railItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        goToScreen(Number(btn.getAttribute("data-index")));
      });
    });

    document.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => {
        goToScreen(Number(el.getAttribute("data-goto")));
      });
    });
  }

  /* ========================================================================
     3. 第 1 屏：多重隐藏面孔像素色块 + 手绘水墨笔触变形引擎
        （复刻并数字活化《HORIZANTAL SMALL.pdf》封面的马赛克五官辨识艺术）
     ======================================================================== */
  function initScreen1HiddenFaces() {
    const canvas = document.getElementById("hiddenFaceCanvas");
    const wrap = document.getElementById("faceCanvasWrap");
    const readout = document.getElementById("featureReadout");
    const badge = document.getElementById("faceIndexBadge");
    const statusText = document.getElementById("faceStatusText");
    const tabBtns = Array.from(document.querySelectorAll(".face-tab"));
    const btnNext = document.getElementById("btnNextFace");
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    let width = 800;
    let height = 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 5 组隐藏面孔预设（归一化坐标 0..1，包含黑/酸绿/砖红像素块、水墨轮廓曲线、隐藏五官微标签）
    const COLORS = {
      black: "#181818",
      lime: "#b4cc56",
      red: "#9e2b31",
      white: "#f5f5f2"
    };

    const faceArchetypes = [
      {
        title: "FACE 01 // THE PROFILE",
        blocks: [
          // 致敬横版书籍封面的构图：左上黑阶梯、顶部酸绿冠、中部砖红横贯色带、右下黑绿咬合
          [0.06, 0.00, 0.28, 0.28, "black"], [0.35, 0.00, 0.18, 0.08, "lime"], [0.33, 0.08, 0.20, 0.11, "black"],
          [0.56, 0.04, 0.09, 0.05, "lime"], [0.75, 0.09, 0.05, 0.14, "lime"], [0.80, 0.24, 0.14, 0.22, "black"],
          [0.92, 0.29, 0.08, 0.22, "lime"], [0.15, 0.38, 0.10, 0.07, "lime"], [0.15, 0.45, 0.35, 0.14, "black"],
          [0.00, 0.55, 0.92, 0.06, "red"], [0.00, 0.61, 0.21, 0.12, "red"], [0.11, 0.66, 0.10, 0.23, "black"],
          [0.43, 0.77, 0.19, 0.11, "black"], [0.31, 0.88, 0.39, 0.12, "black"], [0.58, 0.88, 0.26, 0.12, "lime"],
          [0.71, 0.75, 0.09, 0.14, "lime"], [0.78, 0.69, 0.22, 0.25, "black"], [0.84, 0.63, 0.14, 0.06, "lime"],
          [0.06, 0.88, 0.06, 0.05, "red"], [0.72, 0.32, 0.04, 0.08, "lime"], [0.55, 0.25, 0.02, 0.03, "lime"]
        ],
        strokes: [
          // 侧脸额头->鼻梁->鼻尖->唇->下颌水墨轮廓
          { pts: [[0.56, 0.05], [0.72, 0.08], [0.81, 0.28], [0.84, 0.43], [0.79, 0.61], [0.83, 0.73], [0.78, 0.86], [0.88, 0.98]], w: 5.5 },
          // 粗犷眉骨与眼窝笔触
          { pts: [[0.59, 0.19], [0.61, 0.31], [0.65, 0.22], [0.71, 0.25]], w: 8 },
          // 鼻翼墨点与唇线
          { pts: [[0.58, 0.48], [0.63, 0.42], [0.66, 0.49], [0.70, 0.46]], w: 10 },
          { pts: [[0.56, 0.65], [0.63, 0.65], [0.68, 0.65]], w: 4.5 },
          // 左侧解构符号笔触（复刻封面）
          { pts: [[0.19, 0.16], [0.18, 0.27], [0.23, 0.18], [0.20, 0.35], [0.27, 0.13]], w: 11 },
          { pts: [[0.28, 0.31], [0.56, 0.33]], w: 5 }
        ],
        features: [
          { name: "Eye Brow", x: 0.68, y: 0.28 },
          { name: "Eye", x: 0.69, y: 0.36 },
          { name: "Nose", x: 0.62, y: 0.52 },
          { name: "Mouth", x: 0.66, y: 0.67 },
          { name: "Profile Edge", x: 0.82, y: 0.46 }
        ]
      },
      {
        title: "FACE 02 // THE DIRECT GAZE",
        blocks: [
          [0.22, 0.06, 0.56, 0.14, "black"], [0.18, 0.18, 0.16, 0.32, "lime"], [0.66, 0.18, 0.16, 0.30, "black"],
          [0.26, 0.32, 0.20, 0.08, "red"], [0.54, 0.32, 0.20, 0.08, "lime"], [0.46, 0.34, 0.08, 0.26, "black"],
          [0.10, 0.48, 0.14, 0.18, "black"], [0.76, 0.46, 0.16, 0.20, "red"], [0.34, 0.68, 0.32, 0.06, "red"],
          [0.28, 0.78, 0.44, 0.14, "black"], [0.06, 0.08, 0.10, 0.10, "lime"], [0.84, 0.10, 0.10, 0.12, "lime"],
          [0.20, 0.56, 0.14, 0.16, "black"], [0.66, 0.56, 0.12, 0.18, "lime"], [0.40, 0.18, 0.20, 0.07, "lime"],
          [0.12, 0.82, 0.14, 0.12, "red"], [0.74, 0.84, 0.18, 0.10, "black"], [0.44, 0.90, 0.14, 0.08, "lime"],
          [0.32, 0.44, 0.06, 0.06, "black"], [0.60, 0.44, 0.06, 0.06, "black"], [0.48, 0.60, 0.05, 0.04, "lime"]
        ],
        strokes: [
          { pts: [[0.26, 0.24], [0.24, 0.56], [0.33, 0.80], [0.50, 0.88], [0.67, 0.80], [0.75, 0.54], [0.73, 0.24]], w: 5.5 },
          { pts: [[0.30, 0.35], [0.37, 0.32], [0.43, 0.36]], w: 7 },
          { pts: [[0.56, 0.36], [0.63, 0.32], [0.70, 0.35]], w: 7 },
          { pts: [[0.49, 0.36], [0.47, 0.56], [0.53, 0.57]], w: 6 },
          { pts: [[0.39, 0.70], [0.50, 0.72], [0.61, 0.69]], w: 7.5 },
          { pts: [[0.31, 0.16], [0.50, 0.11], [0.69, 0.17]], w: 8 }
        ],
        features: [
          { name: "Left Eye", x: 0.36, y: 0.42 },
          { name: "Right Eye", x: 0.62, y: 0.42 },
          { name: "Nose Bridge", x: 0.50, y: 0.53 },
          { name: "Lips", x: 0.50, y: 0.71 },
          { name: "Jawline", x: 0.66, y: 0.79 }
        ]
      },
      {
        title: "FACE 03 // THREE-QUARTER TURN",
        blocks: [
          [0.38, 0.04, 0.42, 0.16, "black"], [0.24, 0.14, 0.18, 0.22, "lime"], [0.08, 0.34, 0.84, 0.07, "red"],
          [0.26, 0.28, 0.16, 0.14, "black"], [0.52, 0.26, 0.18, 0.14, "lime"], [0.72, 0.22, 0.18, 0.34, "black"],
          [0.18, 0.48, 0.14, 0.22, "lime"], [0.34, 0.48, 0.16, 0.10, "black"], [0.62, 0.56, 0.24, 0.28, "black"],
          [0.26, 0.68, 0.22, 0.08, "red"], [0.30, 0.78, 0.34, 0.16, "black"], [0.64, 0.84, 0.22, 0.12, "lime"],
          [0.06, 0.72, 0.12, 0.18, "black"], [0.84, 0.08, 0.09, 0.10, "red"], [0.10, 0.08, 0.08, 0.08, "black"],
          [0.46, 0.60, 0.10, 0.06, "lime"], [0.22, 0.88, 0.10, 0.08, "lime"], [0.86, 0.62, 0.10, 0.14, "red"],
          [0.42, 0.20, 0.08, 0.05, "red"], [0.56, 0.44, 0.06, 0.06, "black"], [0.33, 0.38, 0.05, 0.05, "lime"]
        ],
        strokes: [
          { pts: [[0.34, 0.14], [0.24, 0.34], [0.22, 0.54], [0.29, 0.78], [0.44, 0.89], [0.66, 0.76]], w: 5.5 },
          { pts: [[0.27, 0.33], [0.35, 0.31], [0.40, 0.34]], w: 7 },
          { pts: [[0.51, 0.33], [0.60, 0.31], [0.66, 0.35]], w: 7.5 },
          { pts: [[0.42, 0.35], [0.36, 0.53], [0.45, 0.55]], w: 6.5 },
          { pts: [[0.34, 0.69], [0.43, 0.70], [0.52, 0.68]], w: 6 },
          { pts: [[0.68, 0.18], [0.77, 0.42], [0.73, 0.68]], w: 9 }
        ],
        features: [
          { name: "Far Eye", x: 0.33, y: 0.36 },
          { name: "Near Eye", x: 0.58, y: 0.36 },
          { name: "Nose Tip", x: 0.38, y: 0.54 },
          { name: "Cheekbone", x: 0.62, y: 0.52 },
          { name: "Mouth", x: 0.43, y: 0.70 }
        ]
      },
      {
        title: "FACE 04 // THE PLURAL ECHO",
        blocks: [
          // 两张重名面孔在水平方向交叠错位
          [0.12, 0.10, 0.32, 0.16, "black"], [0.52, 0.12, 0.34, 0.16, "lime"], [0.20, 0.30, 0.26, 0.10, "red"],
          [0.50, 0.34, 0.28, 0.10, "black"], [0.08, 0.44, 0.18, 0.26, "lime"], [0.38, 0.24, 0.16, 0.48, "black"],
          [0.74, 0.42, 0.18, 0.28, "red"], [0.18, 0.66, 0.26, 0.10, "black"], [0.52, 0.68, 0.26, 0.08, "lime"],
          [0.24, 0.80, 0.52, 0.12, "black"], [0.04, 0.22, 0.08, 0.10, "red"], [0.86, 0.18, 0.08, 0.14, "black"],
          [0.44, 0.04, 0.12, 0.08, "red"], [0.14, 0.84, 0.10, 0.10, "lime"], [0.78, 0.80, 0.14, 0.14, "black"],
          [0.30, 0.48, 0.10, 0.10, "lime"], [0.60, 0.50, 0.10, 0.10, "red"], [0.46, 0.74, 0.08, 0.06, "red"],
          [0.26, 0.36, 0.05, 0.05, "black"], [0.66, 0.38, 0.05, 0.05, "lime"], [0.48, 0.44, 0.05, 0.05, "white"]
        ],
        strokes: [
          { pts: [[0.18, 0.22], [0.16, 0.56], [0.28, 0.82], [0.46, 0.86]], w: 5 },
          { pts: [[0.52, 0.86], [0.72, 0.80], [0.82, 0.54], [0.78, 0.22]], w: 5 },
          { pts: [[0.24, 0.36], [0.34, 0.35], [0.44, 0.38]], w: 7 },
          { pts: [[0.54, 0.39], [0.65, 0.37], [0.74, 0.40]], w: 7 },
          { pts: [[0.36, 0.40], [0.34, 0.58], [0.41, 0.59]], w: 5.5 },
          { pts: [[0.62, 0.42], [0.64, 0.59], [0.57, 0.60]], w: 5.5 }
        ],
        features: [
          { name: "Subject A · Eye", x: 0.31, y: 0.37 },
          { name: "Subject B · Eye", x: 0.65, y: 0.39 },
          { name: "Overlap Bridge", x: 0.48, y: 0.50 },
          { name: "Dual Mouth", x: 0.49, y: 0.72 },
          { name: "Shared Boundary", x: 0.46, y: 0.27 }
        ]
      },
      {
        title: "FACE 05 // REVERIE IN PIXELS",
        blocks: [
          [0.14, 0.06, 0.34, 0.20, "lime"], [0.48, 0.04, 0.36, 0.14, "black"], [0.08, 0.28, 0.22, 0.26, "black"],
          [0.32, 0.24, 0.36, 0.08, "red"], [0.68, 0.22, 0.22, 0.22, "lime"], [0.24, 0.44, 0.18, 0.14, "lime"],
          [0.56, 0.42, 0.20, 0.14, "black"], [0.16, 0.62, 0.68, 0.06, "red"], [0.28, 0.70, 0.44, 0.16, "black"],
          [0.10, 0.76, 0.16, 0.18, "lime"], [0.74, 0.72, 0.18, 0.22, "black"], [0.42, 0.88, 0.20, 0.10, "lime"],
          [0.44, 0.34, 0.10, 0.22, "black"], [0.86, 0.48, 0.08, 0.12, "red"], [0.04, 0.56, 0.08, 0.10, "red"],
          [0.34, 0.36, 0.07, 0.06, "black"], [0.60, 0.34, 0.07, 0.06, "lime"], [0.46, 0.66, 0.08, 0.05, "white"],
          [0.20, 0.16, 0.06, 0.06, "black"], [0.76, 0.12, 0.06, 0.06, "red"], [0.50, 0.56, 0.05, 0.04, "lime"]
        ],
        strokes: [
          { pts: [[0.22, 0.32], [0.26, 0.64], [0.40, 0.84], [0.58, 0.83], [0.74, 0.60], [0.75, 0.28]], w: 5.5 },
          { pts: [[0.30, 0.39], [0.37, 0.42], [0.43, 0.39]], w: 6.5 },
          { pts: [[0.56, 0.38], [0.62, 0.41], [0.69, 0.37]], w: 6.5 },
          { pts: [[0.49, 0.32], [0.50, 0.51], [0.46, 0.54]], w: 6 },
          { pts: [[0.42, 0.66], [0.50, 0.64], [0.58, 0.66]], w: 6 },
          { pts: [[0.18, 0.24], [0.48, 0.12], [0.80, 0.22]], w: 9 }
        ],
        features: [
          { name: "Closed Eyelid", x: 0.37, y: 0.41 },
          { name: "Eye Brow", x: 0.63, y: 0.33 },
          { name: "Nose", x: 0.50, y: 0.52 },
          { name: "Quiet Lip", x: 0.50, y: 0.66 },
          { name: "Forehead", x: 0.49, y: 0.21 }
        ]
      }
    ];

    // 当前插值状态（确保所有 21 个像素块与 6 条笔触实现丝滑物理弹簧变形）
    let currentIdx = 0;
    let autoCycle = true;
    let lastSwitch = performance.now();

    const liveBlocks = faceArchetypes[0].blocks.map((b) => ({
      x: b[0], y: b[1], w: b[2], h: b[3], colorKey: b[4]
    }));

    const liveStrokes = faceArchetypes[0].strokes.map((s) => ({
      pts: s.pts.map((p) => [p[0], p[1]]),
      w: s.w
    }));

    let pointer = { x: -10, y: -10, active: false };

    function resize() {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function setActiveFace(idx, manual) {
      currentIdx = (idx + faceArchetypes.length) % faceArchetypes.length;
      lastSwitch = performance.now();
      if (manual && statusText) {
        statusText.textContent = `SELECTED // ${faceArchetypes[currentIdx].title}`;
      }
      badge.textContent = `FACE 0${currentIdx + 1} / 05`;
      tabBtns.forEach((b, i) => {
        if (b.hasAttribute("data-face")) {
          b.classList.toggle("active", Number(b.getAttribute("data-face")) === currentIdx);
        }
      });
    }

    tabBtns.forEach((btn) => {
      if (!btn.hasAttribute("data-face")) return;
      btn.addEventListener("click", () => {
        setActiveFace(Number(btn.getAttribute("data-face")), true);
      });
    });

    if (btnNext) {
      btnNext.addEventListener("click", () => {
        setActiveFace(currentIdx + 1, true);
      });
    }

    wrap.addEventListener("click", () => {
      setActiveFace(currentIdx + 1, true);
    });

    const floatCard = document.getElementById("s1FloatCard");

    function updatePointer(clientX, clientY) {
      const rect = wrap.getBoundingClientRect();
      pointer.x = (clientX - rect.left) / rect.width;
      pointer.y = (clientY - rect.top) / rect.height;
      pointer.active = true;

      // 赋予左下角毛玻璃卡片轻盈的反向空间悬浮视差
      if (floatCard) {
        const px = (pointer.x - 0.5) * -10;
        const py = (pointer.y - 0.5) * -8;
        floatCard.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
    }

    wrap.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    wrap.addEventListener("mouseleave", () => {
      pointer.active = false;
      readout.textContent = "SCANNING FEATURES...";
    });
    wrap.addEventListener("touchmove", (e) => {
      if (e.touches.length) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener("resize", resize);
    resize();

    function hexToRgb(hex) {
      const n = parseInt(hex.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    const liveRgb = liveBlocks.map((b) => hexToRgb(COLORS[b.colorKey]));

    function animate(now) {
      requestAnimationFrame(animate);
      if (state.currentScreen !== 0) return;

      if (autoCycle && now - lastSwitch > 4800 && !pointer.active) {
        setActiveFace(currentIdx + 1, false);
      }

      const target = faceArchetypes[currentIdx];

      // 清空纸白画板并绘制极淡建筑网格参考线
      ctx.fillStyle = COLORS.white;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(18, 18, 18, 0.06)";
      ctx.lineWidth = 1;
      const step = 36;
      ctx.beginPath();
      for (let gx = step; gx < width; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      for (let gy = step; gy < height; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();

      // 1. 丝滑插值并绘制所有马赛克像素矩形块
      for (let i = 0; i < liveBlocks.length; i++) {
        const tb = target.blocks[i % target.blocks.length];
        const lb = liveBlocks[i];

        // 微妙呼吸浮动 + 指针探照镜排斥/对焦响应
        const breathX = Math.sin(now * 0.0014 + i * 0.9) * 0.004;
        const breathY = Math.cos(now * 0.0012 + i * 1.1) * 0.004;

        let offsetX = 0;
        let offsetY = 0;
        if (pointer.active) {
          const cx = lb.x + lb.w * 0.5;
          const cy = lb.y + lb.h * 0.5;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.24 && dist > 0.001) {
            // 拨开表层抽象干扰色块，让观者看清底下的五官轮廓
            const push = (1 - dist / 0.24) * 0.032;
            offsetX = (dx / dist) * push;
            offsetY = (dy / dist) * push;
          }
        }

        lb.x += (tb[0] + breathX + offsetX - lb.x) * 0.075;
        lb.y += (tb[1] + breathY + offsetY - lb.y) * 0.075;
        lb.w += (tb[2] - lb.w) * 0.075;
        lb.h += (tb[3] - lb.h) * 0.075;

        const targetRgb = hexToRgb(COLORS[tb[4]]);
        liveRgb[i][0] += (targetRgb[0] - liveRgb[i][0]) * 0.08;
        liveRgb[i][1] += (targetRgb[1] - liveRgb[i][1]) * 0.08;
        liveRgb[i][2] += (targetRgb[2] - liveRgb[i][2]) * 0.08;

        ctx.fillStyle = `rgb(${liveRgb[i][0] | 0}, ${liveRgb[i][1] | 0}, ${liveRgb[i][2] | 0})`;
        ctx.fillRect(
          Math.round(lb.x * width),
          Math.round(lb.y * height),
          Math.round(lb.w * width),
          Math.round(lb.h * height)
        );
      }

      // 2. 丝滑插值并绘制手绘水墨笔触面部轮廓（复刻封面笔刷美感）
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let s = 0; s < liveStrokes.length; s++) {
        const ts = target.strokes[s % target.strokes.length];
        const ls = liveStrokes[s];
        ls.w += (ts.w - ls.w) * 0.08;

        // 统一控制点数量插值
        while (ls.pts.length < ts.pts.length) {
          const last = ls.pts[ls.pts.length - 1];
          ls.pts.push([last[0], last[1]]);
        }

        for (let p = 0; p < ls.pts.length; p++) {
          const tp = ts.pts[Math.min(p, ts.pts.length - 1)];
          ls.pts[p][0] += (tp[0] - ls.pts[p][0]) * 0.085;
          ls.pts[p][1] += (tp[1] - ls.pts[p][1]) * 0.085;
        }

        // 先画白色描边光晕（模仿原书封面黑色方块上穿过的白边笔触！）
        const drawCount = ts.pts.length;
        ctx.beginPath();
        ctx.moveTo(ls.pts[0][0] * width, ls.pts[0][1] * height);
        for (let p = 1; p < drawCount; p++) {
          const prev = ls.pts[p - 1];
          const curr = ls.pts[p];
          const mx = ((prev[0] + curr[0]) * 0.5) * width;
          const my = ((prev[1] + curr[1]) * 0.5) * height;
          ctx.quadraticCurveTo(prev[0] * width, prev[1] * height, mx, my);
        }
        const endPt = ls.pts[drawCount - 1];
        ctx.lineTo(endPt[0] * width, endPt[1] * height);

        ctx.strokeStyle = COLORS.white;
        ctx.lineWidth = ls.w + 5;
        ctx.stroke();

        ctx.strokeStyle = "#141414";
        ctx.lineWidth = ls.w;
        ctx.stroke();
      }

      // 3. 绘制水平版书封面标志性的五官识别标签（Eye Brow / Eye / Nose ...）与鼠标探照准星
      let nearestFeature = null;
      let nearestDist = 999;

      ctx.font = "500 12px 'IBM Plex Mono', monospace";
      target.features.forEach((feat) => {
        const fx = feat.x * width;
        const fy = feat.y * height;
        let isNear = false;
        if (pointer.active) {
          const d = Math.hypot(feat.x - pointer.x, feat.y - pointer.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestFeature = feat;
          }
          if (d < 0.16) isNear = true;
        }

        // 十字微锚点
        ctx.strokeStyle = isNear ? "#e94a3f" : "rgba(18, 18, 18, 0.55)";
        ctx.lineWidth = isNear ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(fx - 6, fy);
        ctx.lineTo(fx + 6, fy);
        ctx.moveTo(fx, fy - 6);
        ctx.lineTo(fx, fy + 6);
        ctx.stroke();

        if (isNear) {
          ctx.beginPath();
          ctx.arc(fx, fy, 18, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 标签底衬（含画布右边界智能避让，确保窄屏手机下永不裁切）
        const labelW = ctx.measureText(feat.name).width + 10;
        const drawLeft = fx + 9 + labelW > width - 6;
        const boxX = drawLeft ? fx - 9 - labelW : fx + 9;
        ctx.fillStyle = isNear ? "#121212" : "rgba(245, 245, 242, 0.9)";
        ctx.fillRect(boxX, fy - 10, labelW, 19);
        ctx.fillStyle = isNear ? "#dee269" : "#181818";
        ctx.fillText(feat.name, boxX + 5, fy + 3);
      });

      if (pointer.active) {
        const px = pointer.x * width;
        const py = pointer.y * height;
        ctx.strokeStyle = "rgba(233, 74, 63, 0.6)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(px, py, 52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        if (nearestFeature && nearestDist < 0.18) {
          readout.textContent = `IDENTIFIED: ${nearestFeature.name.toUpperCase()} // SINGULARITY: FALSE`;
        } else {
          readout.textContent = `PROBE (${(pointer.x * 100) | 0}%, ${(pointer.y * 100) | 0}%) // SEARCHING FACE`;
        }
      }
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     4. 第 2 屏：真实肖像 → Base64 代码字符流的粒子扫描解构引擎
        （读取真实图像像素并提取 canvas.toDataURL Base64 编码，动态粒子转化）
     ======================================================================== */
  function initScreen2Base64Morph() {
    const canvas = document.getElementById("base64Canvas");
    const wrap = document.getElementById("b64CanvasWrap");
    const slider = document.getElementById("b64MorphSlider");
    const percentLabel = document.getElementById("b64PercentLabel");
    const rawStreamEl = document.getElementById("b64RawStream");
    const byteSizeEl = document.getElementById("b64ByteSize");
    const figmaCodeLine = document.getElementById("s2FigmaCodeLine");
    const sampleBtns = Array.from(document.querySelectorAll(".p-chip"));
    const modeBtns = Array.from(document.querySelectorAll(".mode-btn"));
    if (!canvas || !wrap || !SAMPLES.length) return;

    const ctx = canvas.getContext("2d");
    const offCanvas = document.createElement("canvas");
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

    let width = 800;
    let height = 500;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let particles = [];
    let realBase64 = "";
    let mode = "auto";
    let manualProgress = 0; // 0 = 完整肖像，1 = 完整坍缩为 Base64 代码行
    let smoothProgress = 0;
    let pointer = { x: -999, y: -999, active: false };

    const GRID_COLS = window.innerWidth < 768 ? 42 : 58;
    const GRID_ROWS = window.innerWidth < 768 ? 42 : 58;

    function resize() {
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      recomputeTargets();
    }

    function recomputeTargets() {
      if (!particles.length) return;
      const portraitSize = Math.min(width * 0.72, height * 0.78);
      const startX = (width - portraitSize) * 0.5;
      const startY = (height - portraitSize) * 0.46;
      const cellW = portraitSize / GRID_COLS;
      const cellH = portraitSize / GRID_ROWS;

      // 代码态下：粒子排列成多条紧密流动的横向 Base64 字符丝带，最核心一条汇聚于中央代码行
      const bandLines = 7;
      const bandSpacing = 18;
      const bandTop = height * 0.5 - ((bandLines - 1) * bandSpacing) * 0.5;

      particles.forEach((p, idx) => {
        p.imgX = startX + (p.gx + 0.5) * cellW;
        p.imgY = startY + (p.gy + 0.5) * cellH;
        p.size = Math.max(2.2, cellW * 0.92);

        const rowBand = idx % bandLines;
        const colPos = (idx / bandLines) / (particles.length / bandLines);
        p.codeX = width * 0.05 + colPos * (width * 0.9);
        p.codeY = bandTop + rowBand * bandSpacing;
      });
    }

    function loadSample(sampleIndex) {
      const sample = SAMPLES[sampleIndex % SAMPLES.length];
      const img = new Image();
      img.onload = () => {
        offCanvas.width = GRID_COLS;
        offCanvas.height = GRID_ROWS;
        offCtx.drawImage(img, 0, 0, GRID_COLS, GRID_ROWS);

        // 实时从 Canvas 生成真实 Base64 编码字符串
        realBase64 = offCanvas.toDataURL("image/jpeg", 0.8);
        const bodyChars = realBase64.replace(/^data:image\/\w+;base64,/, "");
        rawStreamEl.textContent = realBase64.slice(0, 560) + "...";
        byteSizeEl.textContent = `${(sample.byteLength || realBase64.length).toLocaleString()} BYTES`;

        const imgData = offCtx.getImageData(0, 0, GRID_COLS, GRID_ROWS).data;
        const nextParticles = [];
        let charCursor = 0;

        for (let gy = 0; gy < GRID_ROWS; gy++) {
          for (let gx = 0; gx < GRID_COLS; gx++) {
            const pIdx = (gy * GRID_COLS + gx) * 4;
            const r = imgData[pIdx];
            const g = imgData[pIdx + 1];
            const b = imgData[pIdx + 2];
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

            // 过滤极暗纯黑背景点以提升帧率与层次感
            if (lum < 0.06 && (gx + gy) % 2 === 0) continue;

            const ch = bodyChars[charCursor % bodyChars.length] || "A";
            charCursor++;

            nextParticles.push({
              gx,
              gy,
              r,
              g,
              b,
              lum,
              char: ch,
              x: width * 0.5 + (Math.random() - 0.5) * 180,
              y: height * 0.5 + (Math.random() - 0.5) * 180,
              vx: 0,
              vy: 0,
              imgX: 0,
              imgY: 0,
              codeX: 0,
              codeY: 0,
              size: 4,
              seed: Math.random() * Math.PI * 2
            });
          }
        }

        particles = nextParticles;
        recomputeTargets();
      };
      img.src = sample.dataUrl;
    }

    sampleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        sampleBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        loadSample(Number(btn.getAttribute("data-sample")));
      });
    });

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        modeBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const m = btn.getAttribute("data-b64mode");
        mode = m;
        if (m === "image") {
          manualProgress = 0;
          slider.value = "0";
        } else if (m === "split") {
          manualProgress = 0.52;
          slider.value = "52";
        } else if (m === "code") {
          manualProgress = 1;
          slider.value = "100";
        }
      });
    });

    slider.addEventListener("input", () => {
      mode = "manual";
      modeBtns.forEach((b) => b.classList.remove("active"));
      manualProgress = Number(slider.value) / 100;
    });

    wrap.addEventListener("mousemove", (e) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });

    wrap.addEventListener("mouseleave", () => {
      pointer.active = false;
    });

    wrap.addEventListener("touchmove", (e) => {
      if (!e.touches.length) return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = e.touches[0].clientX - rect.left;
      pointer.y = e.touches[0].clientY - rect.top;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("resize", resize);
    resize();
    loadSample(0);

    function animate(now) {
      requestAnimationFrame(animate);
      if (state.currentScreen !== 1) return;

      let targetProg = manualProgress;
      if (mode === "auto") {
        // 平滑往复呼吸波：展示完整肖像 -> 扫描解构 -> Base64 代码流 -> 重聚为肖像
        const cycle = (Math.sin(now * 0.00085 - Math.PI / 2) + 1) * 0.5;
        targetProg = Math.pow(cycle, 1.15);
        slider.value = String(Math.round(targetProg * 100));
        percentLabel.textContent = `AUTO · ${Math.round(targetProg * 100)}% BASE64`;
      } else {
        percentLabel.textContent = `${Math.round(targetProg * 100)}% BASE64`;
      }

      smoothProgress += (targetProg - smoothProgress) * 0.08;

      ctx.fillStyle = "rgba(8, 8, 8, 0.92)";
      ctx.fillRect(0, 0, width, height);

      // 扫描刀锋分界线：左侧保持清晰具象肖像像素，越过扫描线右侧瞬间解构坍缩为 Base64 代码流
      const portraitSpan = Math.min(width * 0.72, height * 0.78);
      const pLeft = (width - portraitSpan) * 0.5 - 24;
      const pRight = (width + portraitSpan) * 0.5 + 24;
      const scanX = pRight - smoothProgress * (pRight - pLeft);

      if (smoothProgress > 0.02 && smoothProgress < 0.98) {
        const grad = ctx.createLinearGradient(scanX - 28, 0, scanX + 24, 0);
        grad.addColorStop(0, "rgba(222, 226, 105, 0)");
        grad.addColorStop(0.55, "rgba(222, 226, 105, 0.55)");
        grad.addColorStop(0.85, "rgba(233, 74, 63, 0.9)");
        grad.addColorStop(1, "rgba(233, 74, 63, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(scanX - 28, 0, 52, height);
      }

      ctx.font = "500 10px 'IBM Plex Mono', monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const driftOffset = (now * 0.045) % width;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 刀锋左侧 localT = 0（清晰人脸像素），越过刀锋向右平滑解构为 Base64 字符串流（localT -> 1）
        let localT = 0;
        if (smoothProgress >= 0.99) {
          localT = 1;
        } else if (smoothProgress <= 0.01) {
          localT = 0;
        } else {
          const pastKnife = (p.imgX - scanX) / 110;
          localT = Math.max(0, Math.min(1, pastKnife));
        }

        // 代码态横向无限流动感
        let cx = p.codeX - driftOffset;
        if (cx < width * 0.04) cx += width * 0.92;

        const swirlY = Math.sin(localT * Math.PI) * Math.sin(p.seed + now * 0.003) * 34;
        const tx = p.imgX + (cx - p.imgX) * localT;
        const ty = p.imgY + (p.codeY - p.imgY) * localT + swirlY;

        // 鼠标力场排斥（CodePen ParticleSlider 经典物理反馈，拨开像素露出底层 Base64 字符）
        let isDispersed = false;
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 6400 && d2 > 1) {
            const d = Math.sqrt(d2);
            const force = (80 - d) / 80;
            p.vx += (dx / d) * force * 3.8;
            p.vy += (dy / d) * force * 3.8;
            isDispersed = true;
          }
        }

        p.vx += (tx - p.x) * 0.14;
        p.vy += (ty - p.y) * 0.14;
        p.vx *= 0.76;
        p.vy *= 0.76;
        p.x += p.vx;
        p.y += p.vy;

        // 当处于图像态且未被鼠标拨开时绘制肖像像素，处于过渡或代码态（或被拨开）时渲染真实 Base64 字符
        if (localT < 0.32 && !isDispersed) {
          ctx.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        } else if (i % 2 === 0 || localT < 0.85) {
          // 用主题芥末酸绿、砖红与灰白渲染真实 Base64 编码字符
          if (isDispersed || (localT > 0.32 && localT < 0.72)) {
            ctx.fillStyle = i % 7 === 0 ? "#e94a3f" : "#dee269";
          } else {
            const alpha = Math.max(0.28, p.lum * 0.95);
            ctx.fillStyle = `rgba(245, 245, 242, ${alpha.toFixed(2)})`;
          }
          ctx.fillText(p.char, p.x, p.y);
        }
      }

      if (figmaCodeLine) {
        figmaCodeLine.style.color = smoothProgress > 0.65 ? "#dee269" : "rgba(255,255,255,0.68)";
      }
    }

    requestAnimationFrame(animate);
  }

  /* ========================================================================
     5. 像素首字母星座构建与视差（第3屏与第5屏共享 Figma 设计元素）
     ======================================================================== */
  function buildLetterConstellation(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return [];

    const nodes = [];
    DATA.floatingLetters.forEach((item, idx) => {
      const el = document.createElement("div");
      el.className = "constellation-node";
      el.style.left = `${item.x}%`;
      el.style.top = `${item.y}%`;
      el.dataset.letter = item.letter;
      el.dataset.depth = String(0.4 + (idx % 5) * 0.25);

      el.innerHTML = `
        <span class="constellation-letter" style="color:${item.color}">${item.letter}</span>
        <span class="constellation-name">${item.name}</span>
      `;
      container.appendChild(el);
      nodes.push(el);
    });
    return nodes;
  }

  /* ========================================================================
     6. 第 3 屏：Figma 1:1 人物访谈画廊 + 像素首字母联动 + 丝滑详情抽屉
     ======================================================================== */
  const dossier = document.getElementById("interviewDossier");
  const cardsLayer = document.getElementById("s3CardsLayer");
  let s3LetterNodes = [];
  let activePersonId = null;

  function closeDossier() {
    if (!dossier || !cardsLayer) return;
    dossier.classList.remove("is-open");
    cardsLayer.classList.remove("has-focus");
    cardsLayer.querySelectorAll(".person-card").forEach((c) => c.classList.remove("is-focused"));
    s3LetterNodes.forEach((n) => n.classList.remove("is-highlighted"));
    activePersonId = null;
  }

  function initScreen3Interviews() {
    s3LetterNodes = buildLetterConstellation("s3LetterLayer");
    if (!cardsLayer || !dossier) return;

    const initialEl = document.getElementById("dossierInitial");
    const indexEl = document.getElementById("dossierIndex");
    const nameEl = document.getElementById("dossierName");
    const originEl = document.getElementById("dossierOrigin");
    const meaningEl = document.getElementById("dossierMeaning");
    const quoteEl = document.getElementById("dossierQuote");
    const bodyEl = document.getElementById("dossierBody");
    const closeBtn = document.getElementById("dossierCloseBtn");

    function openInterview(item, cardEl) {
      if (activePersonId === item.id && dossier.classList.contains("is-open")) return;
      activePersonId = item.id;

      cardsLayer.classList.add("has-focus");
      cardsLayer.querySelectorAll(".person-card").forEach((c) => {
        c.classList.toggle("is-focused", c === cardEl);
      });

      // 高亮背景中匹配首字母的像素字母图腾
      s3LetterNodes.forEach((node) => {
        node.classList.toggle("is-highlighted", node.dataset.letter === item.initial);
      });

      // 智能停靠方向：若人物位于右半屏（pos-right-mid / pos-top-right），详情面板停靠在左侧空白处，绝不遮挡人物面孔
      const dockLeft = item.cardClass.includes("right");
      dossier.classList.toggle("dock-left", dockLeft);

      initialEl.textContent = item.initial;
      initialEl.style.color = item.accent;
      indexEl.textContent = `INTERVIEW ${item.index} / 05`;
      nameEl.textContent = item.name;
      originEl.textContent = item.origin;
      meaningEl.textContent = item.meaning;
      quoteEl.textContent = `“${item.pullQuote}”`;

      bodyEl.innerHTML = item.paragraphs.map((p) => `<p>${p}</p>`).join("");
      bodyEl.scrollTop = 0;

      dossier.classList.add("is-open");
    }

    DATA.interviews.forEach((item) => {
      const card = document.createElement("article");
      card.className = `person-card ${item.cardClass}`;
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Read interview of ${item.name}`);

      card.innerHTML = `
        <div class="person-img-wrap">
          <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='${item.fallbackImage}'" />
          <div class="person-tag">
            <span class="person-initial-chip" style="color:${item.accent}">${item.initial}</span>
            <span class="person-name-label">${item.name}</span>
          </div>
        </div>
      `;

      // 桌面端悬浮即刻丝滑展开对应人物详情；移动端点击展开
      card.addEventListener("mouseenter", () => {
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          openInterview(item, card);
        }
      });

      card.addEventListener("click", (e) => {
        e.stopPropagation();
        openInterview(item, card);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openInterview(item, card);
        }
      });

      cardsLayer.appendChild(card);
    });

    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeDossier();
    });

    // 点击网格空白区域可收起详情面板，恢复全景欣赏
    document.getElementById("screen-3").addEventListener("click", (e) => {
      if (!e.target.closest(".person-card, .interview-dossier")) {
        closeDossier();
      }
    });

    // 背景像素首字母轻微鼠标视差
    window.addEventListener("mousemove", (e) => {
      if (state.currentScreen !== 2 && state.currentScreen !== 4) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      const targetNodes = state.currentScreen === 2 ? s3LetterNodes : s5LetterNodes;
      targetNodes.forEach((node) => {
        if (node.classList.contains("is-highlighted")) return;
        const depth = Number(node.dataset.depth || 0.6);
        node.style.transform = `translate3d(${(-nx * 16 * depth).toFixed(1)}px, ${(-ny * 12 * depth).toFixed(1)}px, 0)`;
      });
    }, { passive: true });
  }

  /* ========================================================================
     7. 第 4 屏：算法聚光代码幕墙 × 1D至3D盲人摸象星轨罗盘 × 三维表象剥离全息舱
     ======================================================================== */
  function initScreen4FlatSurface() {
    const matrixCanvas = document.getElementById("s4MatrixCanvas");
    const polyCanvas = document.getElementById("s4PolyCanvas");
    const polyHub = document.getElementById("s4PolyHub");
    const dimTag = document.getElementById("s4DimensionTag");
    const orbitalNodesWrap = document.getElementById("s4OrbitalNodes");
    const orbitalBeam = document.getElementById("s4OrbitalBeam");
    const nodeTabsWrap = document.getElementById("s4NodeTabs");
    const chamber = document.getElementById("s4HoloChamber");
    const btnPeel = document.getElementById("btnS4Peel");
    const counterEl = document.getElementById("s4FlatCounter");

    const elPart = document.getElementById("s4ElephantPart");
    const elTruth = document.getElementById("s4HumanTruth");
    const elQuery = document.getElementById("s4LiveQuery");
    const elTag = document.getElementById("s4RecordTag");
    const elScramble = document.getElementById("s4ScrambleCode");
    const elChips = document.getElementById("s4FlatChips");

    if (!chamber || !orbitalNodesWrap) return;

    const SHORT_LABELS = [
      "01 TRUNK",
      "02 EAR",
      "03 LEG",
      "04 SIDE",
      "05 TAIL",
      "06 TUSK"
    ];

    const QUERIES = [
      "ZHANG_WEI",
      "EMILY_CARTER",
      "KIM_MINJUN",
      "YUI_SATO",
      "LIN_XIAOYU",
      "ALL_NAMES"
    ];

    let activeIdx = 0;
    let isPeeled = false;
    let lockedPeel = false;
    let scrambleRaf = 0;
    let introTimer = 0;

    // 字符乱码翻牌解码特效（Scramble Decode）
    const GLYPHS = "0123456789ABCDEF#/_:[]<>?*=";
    function scrambleTextTo(element, finalStr) {
      cancelAnimationFrame(scrambleRaf);
      let frame = 0;
      const totalFrames = 22;
      function step() {
        frame++;
        const progress = frame / totalFrames;
        const revealLen = Math.floor(finalStr.length * progress);
        let out = finalStr.slice(0, revealLen);
        for (let i = revealLen; i < finalStr.length; i++) {
          out += finalStr[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        element.textContent = out;
        if (frame < totalFrames) {
          scrambleRaf = requestAnimationFrame(step);
        } else {
          element.textContent = finalStr;
        }
      }
      step();
    }

    function setPeelState(peeled) {
      isPeeled = peeled;
      chamber.classList.toggle("is-peeled", peeled);
      if (polyHub) polyHub.classList.toggle("is-3d-awake", peeled);
      if (dimTag) dimTag.textContent = peeled ? "3D WHOLE SOUL" : "1D FLAT LINE";
      if (btnPeel) {
        btnPeel.classList.toggle("is-active", peeled);
        btnPeel.textContent = peeled ? "CLOSE SURFACE ↙" : "PEEL SURFACE ↗";
      }
    }

    function selectRecord(idx) {
      activeIdx = (idx + DATA.indexRecords.length) % DATA.indexRecords.length;
      const rec = DATA.indexRecords[activeIdx];

      // 旋转星轨指针指向当前触点角度（正六边形 60° 步进）
      const angleDeg = activeIdx * 60;
      if (orbitalBeam) {
        orbitalBeam.style.transform = `rotate(${angleDeg}deg)`;
      }

      orbitalNodesWrap.querySelectorAll(".orb-node-btn").forEach((b, i) => {
        b.classList.toggle("active", i === activeIdx);
      });
      nodeTabsWrap.querySelectorAll(".s4-tab-chip").forEach((b, i) => {
        b.classList.toggle("active", i === activeIdx);
      });

      elQuery.textContent = `fetch('/search?q=${QUERIES[activeIdx]}')`;
      elTag.textContent = `[${rec.tag}]`;
      scrambleTextTo(elScramble, rec.code);

      // 拆分扁平标签为独立几何卡片
      const parts = rec.flatLabel.split("·").map((s) => s.trim());
      elChips.innerHTML = parts.map((p) => `<span class="flat-part-chip">${p}</span>`).join("");

      elPart.textContent = rec.elephantPart;
      elTruth.textContent = rec.humanTruth;
    }

    // 构建星轨圆盘周边的 6 枚盲人摸象局部触点按钮
    DATA.indexRecords.forEach((_, i) => {
      const rad = ((i * 60 - 90) * Math.PI) / 180;
      const rx = 50 + Math.cos(rad) * 44;
      const ry = 50 + Math.sin(rad) * 44;

      const orbBtn = document.createElement("button");
      orbBtn.type = "button";
      orbBtn.className = "orb-node-btn" + (i === 0 ? " active" : "");
      orbBtn.style.left = `${rx.toFixed(1)}%`;
      orbBtn.style.top = `${ry.toFixed(1)}%`;
      orbBtn.textContent = SHORT_LABELS[i];
      orbBtn.addEventListener("mouseenter", () => selectRecord(i));
      orbBtn.addEventListener("click", () => {
        selectRecord(i);
        lockedPeel = true;
        setPeelState(true);
      });
      orbitalNodesWrap.appendChild(orbBtn);

      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.className = "s4-tab-chip" + (i === 0 ? " active" : "");
      tabBtn.textContent = SHORT_LABELS[i];
      tabBtn.addEventListener("click", () => {
        selectRecord(i);
      });
      nodeTabsWrap.appendChild(tabBtn);
    });

    // 全息解构舱鼠标悬浮剥离 + 丝滑 3D 倾斜景深视差
    chamber.addEventListener("mouseenter", () => {
      clearTimeout(introTimer);
      setPeelState(true);
    });

    chamber.addEventListener("mouseleave", () => {
      chamber.style.transform = "rotateX(0deg) rotateY(0deg)";
      if (!lockedPeel) setPeelState(false);
    });

    chamber.addEventListener("mousemove", (e) => {
      const rect = chamber.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      chamber.style.transform = `rotateX(${(-ny * 9).toFixed(2)}deg) rotateY(${(nx * 11).toFixed(2)}deg)`;
    }, { passive: true });

    chamber.addEventListener("click", () => {
      // 切换锁定剥离状态，避免桌面端 mouseenter 已预掀开时首次点击反而将其合拢
      lockedPeel = !lockedPeel;
      setPeelState(lockedPeel);
    });

    if (btnPeel) {
      btnPeel.addEventListener("click", (e) => {
        e.stopPropagation();
        lockedPeel = !isPeeled;
        setPeelState(lockedPeel);
      });
    }

    // 切入第4屏时的开场戏剧动效：数字飞速跳变 + 自动演示一次一维表象掀开与合拢
    window.triggerScreen4Entrance = () => {
      clearTimeout(introTimer);
      selectRecord(activeIdx);

      // 扁平索引数字从 0 飞速滚动到 1,585,010
      if (counterEl) {
        const targetNum = 1585010;
        const startT = performance.now();
        const dur = 1100;
        function tickCounter(now) {
          const p = Math.min(1, (now - startT) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          counterEl.textContent = Math.floor(targetNum * eased).toLocaleString();
          if (p < 1) requestAnimationFrame(tickCounter);
        }
        requestAnimationFrame(tickCounter);
      }

      if (!lockedPeel) {
        setPeelState(false);
        introTimer = setTimeout(() => {
          if (state.currentScreen !== 3) return;
          setPeelState(true);
          introTimer = setTimeout(() => {
            if (!lockedPeel) setPeelState(false);
          }, 1550);
        }, 720);
      }
    };

    selectRecord(0);

    /* --- 子画布 A：中央 1D 扁平直线 ⇄ 3D 旋转二十面体实时几何变形 --- */
    if (polyCanvas && polyHub) {
      const pCtx = polyCanvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let pw = 140;
      let ph = 140;
      let morph3D = 0; // 0 = 一维水平扁平直线，1 = 完整三维旋转二十面体

      // 构建正二十面体顶点与边
      const phi = (1 + Math.sqrt(5)) / 2;
      const rawVerts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ].map((v) => {
        const len = Math.hypot(v[0], v[1], v[2]);
        return [v[0] / len, v[1] / len, v[2] / len];
      });

      const edges = [];
      for (let i = 0; i < rawVerts.length; i++) {
        for (let j = i + 1; j < rawVerts.length; j++) {
          const d = Math.hypot(
            rawVerts[i][0] - rawVerts[j][0],
            rawVerts[i][1] - rawVerts[j][1],
            rawVerts[i][2] - rawVerts[j][2]
          );
          if (d < 1.15) edges.push([i, j]);
        }
      }

      function resizePoly() {
        const r = polyHub.getBoundingClientRect();
        if (r.width < 10) return;
        pw = r.width;
        ph = r.height;
        polyCanvas.width = Math.floor(pw * dpr);
        polyCanvas.height = Math.floor(ph * dpr);
        pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      window.addEventListener("resize", resizePoly);
      resizePoly();

      function renderPoly(now) {
        requestAnimationFrame(renderPoly);
        if (state.currentScreen !== 3) return;
        if (pw < 20) resizePoly();

        const targetMorph = isPeeled ? 1 : 0.04;
        morph3D += (targetMorph - morph3D) * 0.085;

        pCtx.clearRect(0, 0, pw, ph);
        const cx = pw * 0.5;
        const cy = ph * 0.46;
        const radius = Math.min(pw, ph) * 0.32;

        const ay = now * 0.0012;
        const ax = now * 0.0008;
        const cosY = Math.cos(ay), sinY = Math.sin(ay);
        const cosX = Math.cos(ax), sinX = Math.sin(ax);

        const projected = rawVerts.map((v, idx) => {
          // 旋转 3D 坐标
          const x1 = v[0] * cosY - v[2] * sinY;
          const z1 = v[0] * sinY + v[2] * cosY;
          const y1 = v[1] * cosX - z1 * sinX;
          const z2 = v[1] * sinX + z1 * cosX;

          // 在 1D 态（morph3D -> 0）时，所有顶点坍缩到一条扁平水平线上！
          const flatX = ((idx / (rawVerts.length - 1)) - 0.5) * 2.1;
          const fx = flatX + (x1 - flatX) * morph3D;
          const fy = y1 * morph3D;
          const fz = z2 * morph3D;
          const scale = 2.6 / (2.6 - fz * 0.6);

          return [cx + fx * radius * scale, cy + fy * radius * scale, fz];
        });

        pCtx.lineWidth = 1.2;
        edges.forEach(([a, b], eIdx) => {
          pCtx.strokeStyle = morph3D > 0.45
            ? (eIdx % 5 === 0 ? "rgba(233, 74, 63, 0.78)" : "rgba(222, 226, 105, 0.72)")
            : "rgba(255, 255, 255, 0.65)";
          pCtx.beginPath();
          pCtx.moveTo(projected[a][0], projected[a][1]);
          pCtx.lineTo(projected[b][0], projected[b][1]);
          pCtx.stroke();
        });

        projected.forEach((pt) => {
          pCtx.fillStyle = morph3D > 0.45 ? "#dee269" : "#ffffff";
          pCtx.fillRect(pt[0] - 1.8, pt[1] - 1.8, 3.6, 3.6);
        });
      }
      requestAnimationFrame(renderPoly);
    }

    /* --- 子画布 B：全屏底层代码与全球共享姓名流 + 鼠标X光探照力场 --- */
    if (matrixCanvas) {
      const mCtx = matrixCanvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let mw = window.innerWidth;
      let mh = window.innerHeight;

      const STREAM_TOKENS = [
        "INITIAL_NOT_FOUND", "AA00340-12F5A507", "James Smith", "Zhang Wei",
        "SERIF_FFE20228", "Emily Carter", "Sato Yuki", "Kang Hyun-woo",
        "FACE_NOT_FOUND", "0x0001FF3A", "Tanaka Yuto", "Lin Xiaoyu",
        "ISSUE5_FOUND", "fetch('/search?q=NAME')", "Susan Davis", "Wang Qiang"
      ];

      const lanes = Array.from({ length: 14 }, (_, i) => ({
        yRatio: (i + 0.6) / 14,
        speed: (i % 2 === 0 ? 1 : -1) * (0.18 + (i % 4) * 0.08),
        offset: Math.random() * 1000,
        text: Array.from({ length: 8 }, (__, j) => STREAM_TOKENS[(i * 3 + j) % STREAM_TOKENS.length]).join("   //   ")
      }));

      function resizeMatrix() {
        mw = window.innerWidth;
        mh = window.innerHeight;
        matrixCanvas.width = Math.floor(mw * dpr);
        matrixCanvas.height = Math.floor(mh * dpr);
        mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      window.addEventListener("resize", resizeMatrix);
      resizeMatrix();

      function renderMatrix() {
        requestAnimationFrame(renderMatrix);
        if (state.currentScreen !== 3) return;

        mCtx.clearRect(0, 0, mw, mh);
        mCtx.font = "400 12px 'IBM Plex Mono', monospace";

        lanes.forEach((lane) => {
          lane.offset = (lane.offset + lane.speed) % 900;
          const y = lane.yRatio * mh;
          const dy = Math.abs(state.mouseY - y);
          const nearMouse = dy < 85;

          mCtx.fillStyle = nearMouse
            ? "rgba(222, 226, 105, 0.16)"
            : "rgba(255, 255, 255, 0.045)";
          mCtx.fillText(lane.text + "   //   " + lane.text, -220 + lane.offset, y);
        });

        // 绘制跟随鼠标的微距雷达探照光晕
        const radGrad = mCtx.createRadialGradient(
          state.mouseX, state.mouseY, 8,
          state.mouseX, state.mouseY, 190
        );
        radGrad.addColorStop(0, "rgba(222, 226, 105, 0.10)");
        radGrad.addColorStop(0.55, "rgba(233, 74, 63, 0.05)");
        radGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
        mCtx.fillStyle = radGrad;
        mCtx.fillRect(0, 0, mw, mh);
      }
      requestAnimationFrame(renderMatrix);
    }
  }

  /* ========================================================================
     8. 第 5 屏：Figma 双色框还原 + 21 PANORAMA 全景双面 3D 翻转矩阵与开场涟漪动效
     ======================================================================== */
  let s5LetterNodes = [];

  function initScreen5FlipCards() {
    s5LetterNodes = buildLetterConstellation("s5LetterLayer");
    const well = document.getElementById("s5CardWell");
    const counterEl = document.getElementById("s5FlippedCount");
    const btnWave = document.getElementById("btnWaveFlip");
    const btnReset = document.getElementById("btnResetFlip");
    if (!well) return;

    const exploredSet = new Set();
    let peekTimers = [];

    // 清理未执行的开场自动试翻定时器，保证用户随时介入交互零冲突
    function cancelIntroPeek() {
      if (!peekTimers.length) return;
      peekTimers.forEach((tid) => clearTimeout(tid));
      peekTimers = [];
      well.querySelectorAll(".flip-card.is-peeking").forEach((c) => c.classList.remove("is-peeking"));
    }

    function updateCounter() {
      counterEl.textContent = `EXPLORED: ${String(exploredSet.size).padStart(2, "0")} / 21`;
    }

    DATA.flipCards.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "flip-card";
      card.dataset.idx = String(idx);

      // 计算 7列×3行 对角线波浪阶梯入场延迟，形成三维多米诺落子韵律
      const row = Math.floor(idx / 7);
      const col = idx % 7;
      const dealDelay = 140 + (row + col) * 45;
      card.style.setProperty("--deal-delay", `${dealDelay}ms`);

      const flipBadge = idx === 0 ? `<span class="flip-me-badge">flip me</span>` : `<span>#${item.id}</span>`;
      const idFormatted = `IDENTITY_${item.id.padStart(3, "0")}`;
      const frontLongClass = item.frontWord.length >= 10 ? " is-long-word" : "";
      const backLongClass = item.backWord.length >= 10 ? " is-long-word" : "";

      card.innerHTML = `
        <div class="flip-card-inner">
          <div class="flip-face flip-front">
            <div class="card-top-row">
              <span>${idFormatted}</span>
              ${flipBadge}
            </div>
            <div class="card-center-content">
              <div class="card-word${frontLongClass}">${item.frontWord}</div>
              <p class="card-desc">${item.frontDesc}</p>
            </div>
            <div class="card-foot-label">HOW YOU DEFINE ME</div>
          </div>
          <div class="flip-face flip-back">
            <div class="card-top-row">
              <span>${idFormatted}</span>
              <span>↺</span>
            </div>
            <div class="card-center-content">
              <div class="card-word${backLongClass}">${item.backWord}</div>
              <p class="card-desc">${item.backDesc}</p>
            </div>
            <div class="card-foot-label">HOW I DEFINE MYSELF</div>
          </div>
        </div>
      `;

      // 悬浮即刻交接控制权并记录探索状态，点击锁定/解锁反面状态
      card.addEventListener("mouseenter", () => {
        cancelIntroPeek();
        exploredSet.add(item.id);
        updateCounter();
      });

      card.addEventListener("click", () => {
        cancelIntroPeek();
        card.classList.toggle("is-flipped");
        exploredSet.add(item.id);
        updateCounter();
      });

      well.appendChild(card);
    });

    const allCards = Array.from(well.querySelectorAll(".flip-card"));

    // 第5屏专属初始入场涟漪预演动效：卡片三维落位后，掀起一道对角线黑白交替试翻波纹再优雅合拢
    window.triggerScreen5Entrance = () => {
      cancelIntroPeek();
      // 若用户已通过 WAVE FLIP 将卡片全部翻开，则不覆盖用户的锁定状态
      if (waveInverted) return;

      allCards.forEach((card, idx) => {
        if (card.classList.contains("is-flipped")) return;
        const row = Math.floor(idx / 7);
        const col = idx % 7;
        const startMs = 560 + (row + col) * 58;

        const tOpen = setTimeout(() => {
          if (state.currentScreen !== 4) return;
          card.classList.add("is-peeking");
        }, startMs);

        const tClose = setTimeout(() => {
          card.classList.remove("is-peeking");
        }, startMs + 520);

        peekTimers.push(tOpen, tClose);
      });
    };

    // 一键触发 WAVE FLIP 多米诺波浪翻转特效
    let waveInverted = false;
    btnWave.addEventListener("click", () => {
      cancelIntroPeek();
      waveInverted = !waveInverted;
      allCards.forEach((c, i) => {
        const row = Math.floor(i / 7);
        const col = i % 7;
        const delay = (row + col) * 55;
        setTimeout(() => {
          c.classList.toggle("is-flipped", waveInverted);
          exploredSet.add(DATA.flipCards[i].id);
          updateCounter();
        }, delay);
      });
    });

    btnReset.addEventListener("click", () => {
      cancelIntroPeek();
      waveInverted = false;
      allCards.forEach((c) => c.classList.remove("is-flipped", "is-peeking"));
    });
  }

  /* ========================================================================
     9. 第 6 屏：真实姓名 UTF-8 → 十进制 → 二进制实时可视化解码器
        （参考 YouTube Decimal-to-Binary 原理，将任意输入姓名转化为真实二进制矩阵）
     ======================================================================== */
  function initScreen6BinaryEncoder() {
    const input = document.getElementById("nameBinaryInput");
    const stage = document.getElementById("s6BinaryStage");
    const ribbon = document.getElementById("s6BitRibbon");
    const protocolHeader = document.getElementById("s6ProtocolHeader");
    const bitBadge = document.getElementById("s6BitCountBadge");
    const epilogueText = document.getElementById("s6EpilogueText");
    const chipsWrap = document.getElementById("s6SampleChips");
    const btnCopy = document.getElementById("btnCopyBinary");
    if (!input || !stage) return;

    const encoder = new TextEncoder();
    let latestBinaryString = "";

    // 将十进制字节（0-255）精确转换为 8 位二进制字符串（Decimal to Binary 核心算法）
    function decimalTo8BitBinary(decimalValue) {
      let num = decimalValue;
      let bits = "";
      for (let i = 7; i >= 0; i--) {
        bits += (num >> i) & 1 ? "1" : "0";
      }
      return bits;
    }

    function renderBinaryForName(rawName) {
      const cleanName = rawName.trim() || "unnamed";
      const hasNonAscii = /[^\x00-\x7F]/.test(cleanName);
      input.classList.toggle("has-cjk", hasNonAscii);

      const chars = Array.from(cleanName);
      const allBytes = encoder.encode(cleanName);
      const totalBits = allBytes.length * 8;

      // 计算十六进制校验和用于顶部动态协议头
      let checksum = 0;
      allBytes.forEach((b) => { checksum = (checksum + b) & 0xffff; });
      const hexSum = "0x" + checksum.toString(16).toUpperCase().padStart(4, "0");

      protocolHeader.textContent = `SEARCH_${cleanName.toUpperCase()} // UTF8_BYTES: ${String(allBytes.length).padStart(2, "0")} // TOTAL_BITS: ${totalBits} // CHECKSUM: ${hexSum} // FACE_NOT_FOUND`;
      bitBadge.textContent = `${totalBits} BITS`;

      stage.innerHTML = "";
      const allBitGroups = [];

      chars.forEach((ch, idx) => {
        const charBytes = encoder.encode(ch);
        const charBitsArr = Array.from(charBytes).map((b) => decimalTo8BitBinary(b));
        allBitGroups.push(...charBitsArr);

        const col = document.createElement("div");
        col.className = "byte-column";
        col.style.animationDelay = `${Math.min(idx * 32, 360)}ms`;

        const isCharCjk = ch.charCodeAt(0) > 127;
        const decLabel = Array.from(charBytes).join(" · ");
        const hexLabel = Array.from(charBytes).map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join("");

        const matricesHtml = charBitsArr.map((byteStr) => {
          const cells = byteStr.split("").map((bit) =>
            `<span class="bit-cell ${bit === "1" ? "bit-one" : ""}">${bit}</span>`
          ).join("");
          return `<div class="bit-matrix">${cells}</div>`;
        }).join("");

        col.innerHTML = `
          <div class="byte-char ${isCharCjk ? "is-cjk" : ""}">${ch === " " ? "␣" : ch}</div>
          <div class="byte-dec-hex">DEC ${decLabel} · 0x${hexLabel}</div>
          ${matricesHtml}
        `;
        stage.appendChild(col);
      });

      latestBinaryString = allBitGroups.join(" ");
      ribbon.textContent = latestBinaryString;

      epilogueText.innerHTML = `To a machine, <strong>“${cleanName.replace(/[<>&]/g, "")}”</strong> is reduced to <strong>${totalBits} binary bits</strong> of 0s and 1s. A name is only a flat index—never the multidimensional person behind it.`;

      chipsWrap.querySelectorAll(".sample-name-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.name.toLowerCase() === cleanName.toLowerCase());
      });
    }

    // 渲染快捷姓名灵感芯片
    DATA.sampleNames.forEach((sname) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sample-name-btn";
      btn.dataset.name = sname;
      btn.textContent = sname;
      btn.addEventListener("click", () => {
        input.value = sname;
        renderBinaryForName(sname);
      });
      chipsWrap.appendChild(btn);
    });

    input.addEventListener("input", () => {
      renderBinaryForName(input.value);
    });

    btnCopy.addEventListener("click", () => {
      const nameVal = input.value.trim() || "unnamed";
      const signature = `[IDENTITY BEYOND A NAME] ${nameVal} => ${latestBinaryString}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(signature).then(() => {
          const orig = btnCopy.textContent;
          btnCopy.textContent = "COPIED BINARY SIGNATURE ✓";
          setTimeout(() => { btnCopy.textContent = orig; }, 1800);
        });
      }
    });

    window.triggerBinaryPulse = () => {
      renderBinaryForName(input.value);
    };

    renderBinaryForName(input.value);
  }

  /* ========================================================================
     初始化启动全部模块
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initCustomCursor();
    initFullpageNavigation();
    initScreen1HiddenFaces();
    initScreen2Base64Morph();
    initScreen3Interviews();
    initScreen4FlatSurface();
    initScreen5FlipCards();
    initScreen6BinaryEncoder();
  });
})();
