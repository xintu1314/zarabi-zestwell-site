import * as THREE from "three";
import { TAXONOMY, RUGS } from "../data/rugs-data.js";

const WA_PHONE = "8615307335371";
const BAG_STORAGE_KEY = "zarabi_zestwell_bag_v1";

const STYLE_MAP = Object.fromEntries(TAXONOMY["风格"]);
const SERIES_MAP = Object.fromEntries(TAXONOMY["系列"]);
const CRAFT_MAP = Object.fromEntries(TAXONOMY["工艺"]);
const ORIGIN_MAP = Object.fromEntries(TAXONOMY["产地"]);
const SHAPE_MAP = Object.fromEntries(TAXONOMY["形状"]);

const CURATED_SKUS = [
  { sku: "XD-A0200-C034-S001", local: "assets/rugs/rug_0.webp" },
  { sku: "XZ-A0199-C029-S001", local: "assets/rugs/rug_1.webp" },
  { sku: "HV-MLE-023",         local: "assets/rugs/rug_2.webp" },
  { sku: "HV-PENA-009",        local: "assets/rugs/rug_3.webp" },
  { sku: "CX-A0196-C030-S001", local: "assets/rugs/rug_4.webp" },
  { sku: "LW-008",             local: "assets/rugs/rug_5.webp" },
  { sku: "HV-YT-002",          local: "assets/rugs/rug_6.webp" },
  { sku: "CJ-A0177-C014-S004", local: "assets/rugs/rug_7.webp" },
  { sku: "HV-OBSIDIAN-001",    local: "assets/rugs/rug_8.webp" }
];

const CURATED_RUGS = CURATED_SKUS.map((item, idx) => {
  const found = RUGS.find((r) => r.k === item.sku) || RUGS[idx];
  return { ...found, localImg: item.local, curatedIndex: idx };
});

const state = {
  lang: "zh",
  line: "",
  style: "",
  series: "",
  craft: "",
  origin: "",
  shape: "",
  query: "",
  shownCount: 24,
  activeRug: null,
  selectedMat: "羊毛 · 竹纤维 · 天丝 · 腈纶混纺",
  selectedSize: "200 × 300 cm",
  selectedEdge: "手工精锁边",
  bag: loadBag()
};

function loadBag() {
  try {
    const raw = localStorage.getItem(BAG_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(state.bag));
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2300);
}

function rugDisplayTitle(r) {
  const seriesName = r.sr && SERIES_MAP[r.sr] ? SERIES_MAP[r.sr].split(" · ")[0] : "";
  const styleName = r.st && STYLE_MAP[r.st] ? STYLE_MAP[r.st] : r.l;
  return seriesName ? `${seriesName}系列` : `${styleName}风格`;
}

function rugMetaLine(r) {
  const origin = ORIGIN_MAP[r.or] || "臻选产地";
  const craft = CRAFT_MAP[r.cr] || "定制工艺";
  const shape = SHAPE_MAP[r.sh] || "定制形状";
  return `${origin} · ${craft} · ${shape}`;
}

function rugMaterials(r) {
  if (r.ln === "atelier") return "腈纶 · 羊毛 · 竹纤维 · 天丝";
  const m = (r.q || "").match(/(羊毛|竹纤维|天丝|腈纶|真丝|涤纶|聚丙烯|黄麻|棉)[^，。]*/);
  return m ? m[0].slice(0, 28) : "甄选天然与功能混纺纤维";
}

function rugColorsText(r) {
  const parts = (r.q || "").split(" ");
  return parts[parts.length - 1] || "多色可选（以实物小样为准）";
}

// ==================== LANGUAGE TOGGLE ====================
const I18N = {
  zh: {
    brandSub: "织境",
    navGallery: "展厅",
    navCatalog: "500款目录",
    navCraft: "工艺实验室",
    navProjects: "项目合作",
    navContact: "联系寄样",
    searchShort: "搜索款号…",
    heroKicker: "YOU ARE WALKING PAST · 织境 500 款原创馆藏",
    heroTitle: "ZARABI ATELIER",
    heroCta1: "ENTER THE COLLECTION →",
    manifestoKicker: "SECTION 00 · 织境品牌档案",
    manifestoQuote: "让光，抚过每一根绒。一张地毯，从卷轴中展开；五个织造国度，五十余个系列。",
    manifestoBody: "织境 ZARABI 是一家集设计、研发、生产与进出口贸易于一体的地毯制造商与批发商。研发中心汇集来自世界各地的设计师，涵盖中国手工枪刺定制工坊（285款，支持不规则异形与超大尺寸）以及来自印度、土耳其、埃及与比利时的臻选系列（215款），为私宅、宫邸与星级酒店提供从选款、打样到全球交付的一站式服务。",
    stat1: "原创地毯设计款型",
    stat2: "臻选系列与九大设计语言",
    stat3: "核心织造国度直采",
    stat4: "中 / 阿 / 英三语项目对接",
    catalogTitle: "五百款原创地毯完整目录",
    catalogSub: "按产品线、九种设计语言、五十四大系列、工艺、产地或颜色关键词实时检索。点击任意画框，均可进入完整详情页进行光影研究与寄样定制。"
  },
  en: {
    brandSub: "ATELIER",
    navGallery: "Gallery",
    navCatalog: "500 Rugs",
    navCraft: "Craft Lab",
    navProjects: "Projects",
    navContact: "Contact",
    searchShort: "Search…",
    heroKicker: "YOU ARE WALKING PAST · 500 ORIGINAL RUGS",
    heroTitle: "ZARABI ATELIER",
    heroCta1: "ENTER THE COLLECTION →",
    manifestoKicker: "SECTION 00 · THE HOUSE OF ZARABI",
    manifestoQuote: "Let light touch every pile. From hand-tufted scrolls in China to heritage looms across five nations.",
    manifestoBody: "ZARABI is a rug maker and wholesaler bringing design, development, production and export under one roof. Its design centre gathers designers from around the world, whose ideas light up contemporary homes, palaces and hotels.",
    stat1: "Original Rug Designs",
    stat2: "Curated Series & 9 Styles",
    stat3: "Weaving Nations",
    stat4: "ZH / AR / EN Project Concierge",
    catalogTitle: "COMPLETE 500-RUG ARCHIVE",
    catalogSub: "Filter in real time by product line, 9 design styles, 54 series, craft, origin or color keywords. Click any framed rug to open the full light study & sampling sheet."
  }
};

function applyLanguage() {
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (dict[k]) el.textContent = dict[k];
  });
}

// ==================== EXACT ZESTWELL 3D CIRCULAR CORRIDOR ====================
function init3DGallery() {
  const gal = document.getElementById("gallery");
  const canvas = document.getElementById("gl");
  const pill = document.getElementById("hoverPill");
  const hint1 = document.getElementById("hintLine1");
  const hint2 = document.getElementById("hintLine2");
  if (!gal || !canvas) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SMALL = matchMedia("(max-width:819px), (orientation:portrait) and (max-width:1100px)");
  const portrait = () => SMALL.matches && window.innerWidth < window.innerHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const WALL = new THREE.Color("#FFF9EC");
  scene.background = WALL.clone();
  scene.fog = new THREE.Fog(new THREE.Color("#FFF9EC"), 10, 46);

  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

  // Exact Zestwell Corridor Dimensions
  const R = 18, RIN = 12.2, H = 6.2, N = 36, STEP = (Math.PI * 2) / N;
  const PW = 1.36, PH = PW * (763 / 567), PY = 1.95;

  // Vertical gradient wall helper (exact Zestwell warm cream wash)
  function gradTex(stops) {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 256);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    x.fillStyle = g;
    x.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Outer wall (facing inward)
  const outerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 160, 1, true),
    new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      map: gradTex([[0, "#F5EBD8"], [0.2, "#FBF3E3"], [0.6, "#FBF3E3"], [0.86, "#F8EDD9"], [1, "#EFDFC4"]])
    })
  );
  outerWall.position.y = H / 2;
  scene.add(outerWall);

  // Inner pillar (facing outward)
  const innerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true),
    new THREE.MeshBasicMaterial({
      map: gradTex([[0, "#F7EEDD"], [0.3, "#FFFAF0"], [0.8, "#FDF5E6"], [1, "#F1E1C6"]])
    })
  );
  innerWall.position.y = H / 2;
  scene.add(innerWall);

  // Warm sand radial-gradient floor (exact Zestwell smooth floor)
  function floorTex() {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(512, 512, (512 * RIN) / R, 512, 512, 512);
    g.addColorStop(0, "#EDD6B0");
    g.addColorStop(0.55, "#F3E1C3");
    g.addColorStop(1, "#EFDAB8");
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 1024);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 160), new THREE.MeshBasicMaterial({ map: floorTex() }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const ceil = new THREE.Mesh(
    new THREE.CircleGeometry(R, 160),
    new THREE.MeshBasicMaterial({ color: "#FAF1E0", side: THREE.BackSide })
  );
  ceil.rotation.x = -Math.PI / 2;
  ceil.position.y = H;
  scene.add(ceil);

  // Soft white wall halo + warm drop shadow (exact Zestwell)
  function radial(inner, outer, a) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(a, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const haloTex = radial("rgba(255,255,255,0.95)", "rgba(255,255,255,0)", 0.35);
  const shadowTex = radial("rgba(120,90,50,0.28)", "rgba(120,90,50,0)", 0.25);

  // Load 9 local rug textures
  const loader = new THREE.TextureLoader();
  const rugTexs = CURATED_RUGS.map((r) => {
    const t = loader.load(r.localImg);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
  });

  // Transparent floating museum wall plaque (exact Zestwell typography on wall)
  function labelTex(r) {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 260;
    const x = c.getContext("2d");
    x.fillStyle = "#3A3550";
    x.font = '500 54px "Newsreader", "Noto Serif SC", Georgia, serif';
    x.fillText(rugDisplayTitle(r), 24, 78);
    x.font = 'italic 400 44px "Newsreader", Georgia, serif';
    x.fillText(r.k, 24, 146);
    x.font = '400 28px "DM Mono", monospace';
    x.globalAlpha = 0.7;
    x.fillText(`${ORIGIN_MAP[r.or] || "ZARABI"} · ${CRAFT_MAP[r.cr] || "RUG"}`, 24, 210);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  const labels = CURATED_RUGS.map(labelTex);
  const frames = [];
  const frameMat = new THREE.MeshBasicMaterial({ color: "#D3AA72" });
  const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
  const printGeo = new THREE.PlaneGeometry(PW, PH);
  const haloGeo = new THREE.PlaneGeometry(PW * 2.1, PH * 1.75);
  const shadowGeo = new THREE.PlaneGeometry(PW * 1.25, PH * 1.18);
  const labelGeo = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);

  const NI = 24;
  const slotList = [];
  for (let s = 0; s < N; s++) slotList.push({ side: "out", a: s * STEP, idx: s % 9 });
  for (let k = 0; k < NI; k++) slotList.push({ side: "in", a: ((k + 0.5) * Math.PI * 2) / NI, idx: (k + 4) % 9 });

  slotList.forEach(({ side, a, idx }, s) => {
    const g = new THREE.Group();
    const rr = side === "out" ? R - 0.02 : RIN + 0.02;
    g.position.set(rr * Math.cos(a), 0, rr * Math.sin(a));
    if (side === "out") g.lookAt(0, 0, 0);
    else g.lookAt(2 * g.position.x, 0, 2 * g.position.z);

    const halo = new THREE.Mesh(haloGeo, new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, fog: true }));
    halo.position.set(0, PY + 0.05, 0.005);
    g.add(halo);

    const sh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    sh.position.set(0.05, PY - 0.06, 0.01);
    g.add(sh);

    const fr = new THREE.Mesh(frameGeo, frameMat);
    fr.position.set(0, PY, 0.045);
    g.add(fr);

    const pr = new THREE.Mesh(printGeo, new THREE.MeshBasicMaterial({ map: rugTexs[idx] }));
    pr.position.set(0, PY, 0.077);
    pr.userData.slot = s;
    g.add(pr);

    const lb = new THREE.Mesh(labelGeo, new THREE.MeshBasicMaterial({ map: labels[idx], transparent: true }));
    lb.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
    g.add(lb);

    scene.add(g);
    frames.push({ slot: s, idx, side, a, group: g, print: pr, rug: CURATED_RUGS[idx] });
  });

  // Exact Zestwell Camera Poses (sweeping curved corridor!)
  const WALK = { r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
  const FOCUS = { r: R - 4.26, yaw: Math.PI / 2, y: PY - 0.52, pitch: 0 };
  const FOCUS_IN = { r: RIN + 4.26, yaw: -Math.PI / 2, y: PY - 0.52, pitch: 0 };
  const WALK_M = { r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 };
  const FOCUS_M = { r: R - 5.2, yaw: Math.PI / 2, y: PY - 1.05, pitch: 0 };
  const FOCUS_M_IN = { r: RIN + 5.2, yaw: -Math.PI / 2, y: PY - 1.05, pitch: 0 };
  const D = () => (portrait() ? 0.14 + STEP * 0.9 : 0.14);

  function poseFor(kind, th, side = "out") {
    const inn = side === "in";
    const base = kind === "walk"
      ? (portrait() ? WALK_M : WALK)
      : (portrait() ? (inn ? FOCUS_M_IN : FOCUS_M) : (inn ? FOCUS_IN : FOCUS));
    return { th, ...base };
  }

  const tmpV = new THREE.Vector3();
  const tmpL = new THREE.Vector3();

  function applyPose(p) {
    const c = Math.cos(p.th), s = Math.sin(p.th);
    camera.position.set(p.r * c, p.y, p.r * s);
    const tx = s, tz = -c; // tangent forward down the circular corridor (inner pillar on LEFT, outer wall on RIGHT)
    const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * c;
    const dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * s;
    tmpL.set(camera.position.x + dx, p.y + p.pitch, camera.position.z + dz);
    camera.lookAt(tmpL);
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const glidePose = (a, b, t) => {
    const m = 1 - Math.pow(1 - t, 4);
    const q = 1 - Math.pow(1 - t, 2);
    const c = 1 - Math.pow(1 - t, 3);
    return {
      th: lerp(a.th, b.th, m),
      r: lerp(a.r, b.r, c),
      yaw: lerp(a.yaw, b.yaw, q),
      y: lerp(a.y, b.y, c),
      pitch: lerp(a.pitch, b.pitch, c)
    };
  };

  const st = {
    mode: "walk", // walk | glide | focus
    th: D(),
    thTarget: D(),
    glide: null,
    focusSlot: -1,
    pose: poseFor("walk", D()),
    hoveringRug: false,
    manualUntil: 0
  };

  function setHint(isFocus) {
    if (!hint1 || !hint2) return;
    hint1.textContent = isFocus ? "点击画框展开详情 · CLICK TO OPEN" : "滚轮 / 触控板滑动或拖拽漫步展厅";
    hint2.textContent = isFocus ? "按 ESC 或点击空白处返回展厅" : "点击任意地毯画框拉近鉴赏";
  }
  setHint(false);

  function startGlide(to, then) {
    st.glide = { from: { ...st.pose }, to, t0: performance.now(), dur: reduce ? 0 : 900, then };
    st.mode = "glide";
  }

  function focusSlot(s) {
    const f = frames[s];
    let a = f.a;
    while (a - st.pose.th > Math.PI) a -= Math.PI * 2;
    while (a - st.pose.th < -Math.PI) a += Math.PI * 2;
    st.focusSlot = s;
    setHint(true);
    startGlide(poseFor("focus", a, f.side), () => {
      st.mode = "focus";
      st.th = st.thTarget = a + D();
    });
  }

  function stepBack() {
    if (st.mode !== "focus") return;
    st.th = st.thTarget = st.pose.th + D();
    setHint(false);
    pill?.classList.remove("on");
    startGlide(poseFor("walk", st.th), () => {
      st.mode = "walk";
      st.focusSlot = -1;
    });
  }

  function stepPrint(d) {
    if (st.mode === "focus") stepBack();
    st.manualUntil = performance.now() + 3500;
    st.thTarget = (Math.round((st.thTarget - D()) / STEP) - d) * STEP + D();
  }

  document.getElementById("nextRugBtn")?.addEventListener("click", () => stepPrint(1));
  document.getElementById("prevRugBtn")?.addEventListener("click", () => stepPrint(-1));

  // Direct wheel / trackpad scroll walks the 3D corridor when viewing the top gallery (just like Zestwell)
  const WHEEL_K = 0.0016;
  gal.addEventListener("wheel", (e) => {
    const pageOn = document.getElementById("page").classList.contains("on");
    const listOn = document.getElementById("list").classList.contains("on");
    if (pageOn || listOn || window.scrollY > 8) return;
    e.preventDefault();
    if (st.mode === "focus") { stepBack(); return; }
    if (st.mode !== "walk") return;
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    const d = e.deltaMode === 1 ? raw * 33 : raw;
    st.thTarget -= d * WHEEL_K;
  }, { passive: false });

  // Raycasting
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pointer = { x: -1, y: -1 };
  const printMeshes = frames.map((f) => f.print);

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return -1;
    ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(printMeshes, false)[0];
    return hit ? hit.object.userData.slot : -1;
  }

  function projectSlot(s) {
    const f = frames[s];
    const rect = canvas.getBoundingClientRect();
    const pts = [[-PW / 2, PY + PH / 2], [PW / 2, PY + PH / 2], [-PW / 2, PY - PH / 2], [PW / 2, PY - PH / 2]];
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(([px, py]) => {
      tmpV.set(px, py, 0.08);
      f.group.localToWorld(tmpV);
      tmpV.project(camera);
      const sx = rect.left + ((tmpV.x + 1) / 2) * rect.width;
      const sy = rect.top + ((1 - tmpV.y) / 2) * rect.height;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx);
      y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  function flyToPage(slotIndex) {
    const f = frames[slotIndex];
    const fromRect = projectSlot(slotIndex);
    pill?.classList.remove("on");
    openRugPage(f.rug);

    const pFrame = document.getElementById("pageFrame");
    if (!pFrame || reduce) return;
    const to = pFrame.getBoundingClientRect();
    const fl = document.createElement("div");
    fl.className = "flyer";
    fl.style.width = `${to.width}px`;
    fl.style.height = `${to.height}px`;
    fl.innerHTML = `<img src="${f.rug.localImg || f.rug.t}" alt="${f.rug.k}">`;
    document.body.appendChild(fl);

    const sx = Math.max(0.2, fromRect.w / to.width);
    const sy = Math.max(0.2, fromRect.h / to.height);
    pFrame.classList.add("ghost");
    const anim = fl.animate(
      [
        { transform: `translate(${fromRect.x}px, ${fromRect.y}px) scale(${sx}, ${sy})` },
        { transform: `translate(${to.left}px, ${to.top}px) scale(1, 1)` }
      ],
      { duration: 340, easing: "cubic-bezier(.25,.75,.25,1)", fill: "forwards" }
    );
    anim.onfinish = () => {
      pFrame.classList.remove("ghost");
      fl.remove();
    };
  }

  // Pointer drag (horizontal) + click to focus -> open
  let drag = null;
  gal.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".gui button, .gui a, #list")) return;
    drag = { x: e.clientX, y: e.clientY, th: st.thTarget, moved: false, id: e.pointerId };
  });

  window.addEventListener("pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6 && !drag.moved) {
      drag.moved = true;
      gal.classList.add("dragging");
      if (st.mode === "focus") {
        stepBack();
        drag = null;
        gal.classList.remove("dragging");
        return;
      }
    }
    if (drag.moved && st.mode === "walk") {
      st.manualUntil = performance.now() + 3000;
      st.thTarget = drag.th + dx * 0.0024;
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const wasDrag = drag.moved;
    drag = null;
    gal.classList.remove("dragging");
    if (wasDrag) return;
    if (e.target.closest(".gui button, .gui a, .nav, #page, #list, #drawer")) return;
    const s = pick(e.clientX, e.clientY);
    if (st.mode === "walk" && s >= 0) {
      focusSlot(s);
    } else if (st.mode === "focus") {
      if (s === st.focusSlot) flyToPage(s);
      else if (s >= 0) focusSlot(s);
      else stepBack();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (document.getElementById("page").classList.contains("on")) return;
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (e.key === "Escape" && st.mode === "focus") stepBack();
    if (st.mode === "walk" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      stepPrint(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  // ResizeObserver wrapped in rAF
  function sizeRenderer() {
    const w = gal.clientWidth;
    const h = gal.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  const ro = new ResizeObserver(() => requestAnimationFrame(sizeRenderer));
  ro.observe(gal);
  sizeRenderer();

  let lastT = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    const pageOn = document.getElementById("page").classList.contains("on");
    const listOn = document.getElementById("list").classList.contains("on");

    if (st.mode === "walk") {
      st.th += (st.thTarget - st.th) * (1 - Math.exp(-dt / 0.28));
      st.pose = poseFor("walk", st.th);
    } else if (st.mode === "glide" && st.glide) {
      const t = st.glide.dur <= 0 ? 1 : Math.min(1, (now - st.glide.t0) / st.glide.dur);
      st.pose = glidePose(st.glide.from, st.glide.to, t);
      if (t >= 1) {
        const done = st.glide.then;
        st.glide = null;
        if (done) done();
      }
    }

    applyPose(st.pose);
    renderer.render(scene, camera);

    // Floating pill on hover
    if (!drag && !pageOn && !listOn && pointer.x >= 0) {
      const s = pick(pointer.x, pointer.y);
      st.hoveringRug = s >= 0;
      if (s >= 0 && pill) {
        const r = frames[s].rug;
        pill.textContent = st.mode === "focus" && s === st.focusSlot ? `打开 ${r.k} 详情 · OPEN` : `${r.k} · ${rugDisplayTitle(r)}`;
        pill.style.left = `${pointer.x}px`;
        pill.style.top = `${pointer.y - 26}px`;
        pill.classList.add("on");
        gal.style.cursor = "pointer";
      } else {
        pill?.classList.remove("on");
        gal.style.cursor = "grab";
      }
    } else {
      st.hoveringRug = false;
      pill?.classList.remove("on");
    }
  }
  requestAnimationFrame(tick);
}

// ==================== CURATED LIST OVERLAY (#list) ====================
function initCuratedWall() {
  const grid = document.getElementById("curatedWallGrid");
  const listEl = document.getElementById("list");
  const btn3D = document.getElementById("view3DBtn");
  const btnWall = document.getElementById("viewWallBtn");
  if (!grid || !listEl) return;

  grid.innerHTML = CURATED_RUGS.map((r) => `
    <button class="zcard" data-slug="${r.s}" type="button">
      <span class="zart"><img src="${r.localImg}" alt="${r.k}" loading="lazy"></span>
      <b>${rugDisplayTitle(r)}</b>
      <em>${r.k}</em>
      <small>${ORIGIN_MAP[r.or] || "臻选"} · ${CRAFT_MAP[r.cr] || "定制"}</small>
    </button>
  `).join("");

  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".zcard");
    if (!card) return;
    const rug = CURATED_RUGS.find((r) => r.s === card.dataset.slug);
    if (rug) openRugPage(rug);
  });

  btn3D?.addEventListener("click", () => {
    btn3D.classList.add("on");
    btnWall?.classList.remove("on");
    listEl.classList.remove("on");
    listEl.setAttribute("aria-hidden", "true");
  });

  btnWall?.addEventListener("click", () => {
    btnWall.classList.add("on");
    btn3D?.classList.remove("on");
    listEl.classList.add("on");
    listEl.setAttribute("aria-hidden", "false");
  });
}

// ==================== 500-RUG ARCHIVE ====================
function initCatalog() {
  const styleChips = document.getElementById("styleChips");
  const seriesSelect = document.getElementById("seriesSelect");
  const craftSelect = document.getElementById("craftSelect");
  const originSelect = document.getElementById("originSelect");
  const shapeSelect = document.getElementById("shapeSelect");
  const searchInput = document.getElementById("searchInput");
  const searchClear = document.getElementById("searchClear");
  const lineTabs = document.getElementById("lineTabs");
  const resetBtn = document.getElementById("resetFiltersBtn");
  const loadMoreBtn = document.getElementById("loadMoreBtn");

  const styleCounts = {};
  RUGS.forEach((r) => { if (r.st) styleCounts[r.st] = (styleCounts[r.st] || 0) + 1; });

  styleChips.innerHTML = TAXONOMY["风格"].map(([val, label]) => {
    const cnt = val ? ` (${styleCounts[val] || 0})` : "";
    return `<button class="chip ${val === "" ? "on" : ""}" data-style="${val}" type="button">${val ? label : "全部风格"}${cnt}</button>`;
  }).join("");

  const fillSelect = (sel, entries) => {
    sel.innerHTML = entries.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  };
  fillSelect(seriesSelect, TAXONOMY["系列"]);
  fillSelect(craftSelect, TAXONOMY["工艺"]);
  fillSelect(originSelect, TAXONOMY["产地"]);
  fillSelect(shapeSelect, TAXONOMY["形状"]);

  lineTabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".line-tab");
    if (!tab) return;
    state.line = tab.dataset.line;
    state.shownCount = 24;
    syncFilterUI();
    renderCatalog();
  });

  styleChips.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.style = chip.dataset.style;
    state.line = state.style === "" ? "" : "atelier";
    state.shownCount = 24;
    syncFilterUI();
    renderCatalog();
  });

  seriesSelect.addEventListener("change", () => {
    state.series = seriesSelect.value;
    if (state.series) { state.line = "collection"; state.style = ""; }
    state.shownCount = 24;
    syncFilterUI();
    renderCatalog();
  });

  craftSelect.addEventListener("change", () => { state.craft = craftSelect.value; state.shownCount = 24; renderCatalog(); });
  originSelect.addEventListener("change", () => { state.origin = originSelect.value; state.shownCount = 24; renderCatalog(); });
  shapeSelect.addEventListener("change", () => { state.shape = shapeSelect.value; state.shownCount = 24; renderCatalog(); });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value.trim().toLowerCase();
    searchClear.classList.toggle("show", state.query.length > 0);
    state.shownCount = 24;
    renderCatalog();
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    searchClear.classList.remove("show");
    state.shownCount = 24;
    renderCatalog();
  });

  resetBtn.addEventListener("click", () => {
    state.line = state.style = state.series = state.craft = state.origin = state.shape = state.query = "";
    state.shownCount = 24;
    searchInput.value = "";
    searchClear.classList.remove("show");
    syncFilterUI();
    renderCatalog();
  });

  loadMoreBtn.addEventListener("click", () => {
    state.shownCount += 24;
    renderCatalog();
  });

  document.getElementById("nationsStrip")?.addEventListener("click", (e) => {
    const card = e.target.closest(".nation-card");
    if (!card) return;
    state.line = state.style = state.series = state.craft = state.shape = "";
    state.origin = card.dataset.origin;
    state.shownCount = 24;
    syncFilterUI();
    renderCatalog();
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("featuredSeriesBar")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".series-pill");
    if (!btn) return;
    state.line = "collection";
    state.style = state.origin = state.craft = state.shape = "";
    state.series = btn.dataset.series;
    state.shownCount = 24;
    syncFilterUI();
    renderCatalog();
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("navSearchBtn")?.addEventListener("click", () => {
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => searchInput.focus(), 320);
  });

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => searchInput.focus(), 250);
    }
  });

  document.getElementById("rugGrid").addEventListener("click", (e) => {
    const addBtn = e.target.closest(".quick-add");
    if (addBtn) {
      e.stopPropagation();
      const rug = RUGS.find((r) => r.s === addBtn.dataset.slug);
      if (rug) addToBag(rug);
      return;
    }
    const card = e.target.closest(".rug-card");
    if (card) {
      const rug = RUGS.find((r) => r.s === card.dataset.slug);
      if (rug) openRugPage(rug);
    }
  });

  renderCatalog();
}

function syncFilterUI() {
  document.querySelectorAll("#lineTabs .line-tab").forEach((el) => el.classList.toggle("on", el.dataset.line === state.line));
  document.querySelectorAll("#styleChips .chip").forEach((el) => el.classList.toggle("on", el.dataset.style === state.style));
  document.getElementById("seriesSelect").value = state.series;
  document.getElementById("craftSelect").value = state.craft;
  document.getElementById("originSelect").value = state.origin;
  document.getElementById("shapeSelect").value = state.shape;
}

function getFilteredRugs() {
  return RUGS.filter((r) => {
    if (state.line && r.ln !== state.line) return false;
    if (state.style && r.st !== state.style) return false;
    if (state.series && r.sr !== state.series) return false;
    if (state.craft && r.cr !== state.craft) return false;
    if (state.origin && r.or !== state.origin) return false;
    if (state.shape && r.sh !== state.shape) return false;
    if (state.query) {
      const hay = `${r.k} ${r.l} ${r.q} ${SERIES_MAP[r.sr] || ""} ${ORIGIN_MAP[r.or] || ""} ${CRAFT_MAP[r.cr] || ""}`.toLowerCase();
      if (!hay.includes(state.query)) return false;
    }
    return true;
  });
}

function renderCatalog() {
  const grid = document.getElementById("rugGrid");
  const countEl = document.getElementById("resultCount");
  const moreWrap = document.getElementById("catalogMore");
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  const list = getFilteredRugs();
  const bagSlugs = new Set(state.bag.map((b) => b.slug));

  countEl.textContent = `共 ${list.length} 款`;
  if (list.length === 0) {
    grid.innerHTML = `<div class="empty-state">未找到符合条件的地毯款型，请尝试放宽筛选或点击“重置筛选”。</div>`;
    moreWrap.style.display = "none";
    return;
  }

  const slice = list.slice(0, state.shownCount);
  grid.innerHTML = slice.map((r) => {
    const inBag = bagSlugs.has(r.s);
    const badge = r.ln === "atelier" ? "定制工坊" : "臻选系列";
    return `
      <article class="rug-card" data-slug="${r.s}">
        <div class="rug-thumb-wrap">
          <div class="rug-frame"><img src="${r.t}" alt="${r.k}" loading="lazy"></div>
          <span class="rug-badge">${badge}</span>
        </div>
        <div class="rug-body">
          <div class="rug-sku">${r.k}</div>
          <h3 class="rug-title">${rugDisplayTitle(r)}</h3>
          <div class="rug-specs">${rugMetaLine(r)}</div>
          <div class="rug-foot">
            <div class="swatches">
              ${(r.p || []).slice(0, 3).map((hex) => `<span class="swatch" style="background:${hex}"></span>`).join("")}
            </div>
            <button class="quick-add ${inBag ? "added" : ""}" data-slug="${r.s}" type="button">${inBag ? "已加样 ✓" : "+ 选样"}</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  if (slice.length < list.length) {
    moreWrap.style.display = "block";
    loadMoreBtn.textContent = `LOAD MORE RUGS (${slice.length} / ${list.length})`;
  } else {
    moreWrap.style.display = "none";
  }
}

// ==================== FULL-PAGE PRODUCT DETAIL OVERLAY (#page) ====================
function openRugPage(rug) {
  state.activeRug = rug;
  const page = document.getElementById("page");
  const frame = document.getElementById("pageFrame");
  const img = document.getElementById("pageImg");

  document.getElementById("pageTopSku").textContent = rug.k;
  document.getElementById("pageTitle").textContent = `${rug.k} · ${rugDisplayTitle(rug)}`;
  document.getElementById("pageSub").textContent = `${rugMetaLine(rug)} · ${rugColorsText(rug)}`;
  document.getElementById("pageDesc").textContent =
    rug.ln === "atelier"
      ? `来自织境中国手工枪刺定制工坊的${rugDisplayTitle(rug)}原创设计。采用腈纶、羊毛、竹纤维与天丝黄金配比混纺，绒面饱满温润，支持按房间平面图定制任意尺寸与不规则异形轮廓。`
      : `织境全球臻选系列（${rugDisplayTitle(rug)}），源自${ORIGIN_MAP[rug.or] || "合作织造工坊"}，采用${CRAFT_MAP[rug.cr] || "精湛织造"}工艺，兼具细腻图案表现与稳定项目交期，适合私宅、宫邸与星级酒店成套搭配。`;

  img.src = rug.f || rug.t;
  img.alt = rug.k;
  frame.className = "page-oak-frame";
  document.querySelectorAll("#lightBar .light-btn").forEach((b) => b.classList.toggle("on", b.dataset.light === "neutral"));

  document.getElementById("pagePalette").innerHTML =
    `<span>PALETTE:</span>` +
    (rug.p || []).map((hex) => `<span class="swatch" style="background:${hex}"></span><span>${hex}</span>`).join("");

  const matOptions = rug.ln === "atelier"
    ? ["羊毛 · 竹纤维 · 天丝 · 腈纶混纺", "新西兰纯羊毛定制", "羊毛 + 真丝/竹丝高光混纺"]
    : [rugMaterials(rug), "项目商用高耐磨定制配方"];
  const sizeOptions = rug.ln === "atelier"
    ? ["160 × 230 cm", "200 × 300 cm", "240 × 340 cm", "300 × 400 cm", "按空间异形定制"]
    : ["160 × 230 cm", "200 × 290 cm", "240 × 340 cm", "酒店多尺寸批量询价"];
  const edgeOptions = ["手工精锁边", "隐形折边加厚", "无边异形修剪"];

  state.selectedMat = matOptions[0];
  state.selectedSize = sizeOptions[1] || sizeOptions[0];
  state.selectedEdge = edgeOptions[0];

  renderChoiceChips("matChips", matOptions, state.selectedMat, (v) => (state.selectedMat = v));
  renderChoiceChips("sizeChips", sizeOptions, state.selectedSize, (v) => (state.selectedSize = v));
  renderChoiceChips("edgeChips", edgeOptions, state.selectedEdge, (v) => (state.selectedEdge = v));

  document.getElementById("customW").value = "";
  document.getElementById("customL").value = "";
  updatePageWaHref();

  const related = RUGS.filter((x) => x.s !== rug.s && ((rug.sr && x.sr === rug.sr) || (rug.st && x.st === rug.st))).slice(0, 4);
  document.getElementById("relatedGrid").innerHTML = related.map((r) => `
    <button class="zcard" data-slug="${r.s}" type="button">
      <span class="zart"><img src="${r.t}" alt="${r.k}" loading="lazy"></span>
      <b>${rugDisplayTitle(r)}</b>
      <em>${r.k}</em>
      <small>${ORIGIN_MAP[r.or] || "臻选"} · ${CRAFT_MAP[r.cr] || "定制"}</small>
    </button>
  `).join("");

  page.classList.add("on");
  page.setAttribute("aria-hidden", "false");
  page.scrollTop = 0;
  document.body.classList.add("modal-open", "paged");
}

function renderChoiceChips(containerId, items, activeVal, onSelect) {
  const el = document.getElementById(containerId);
  el.innerHTML = items.map((item) => `<button class="chip ${item === activeVal ? "on" : ""}" type="button">${item}</button>`).join("");
  el.onclick = (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    el.querySelectorAll(".chip").forEach((c) => c.classList.remove("on"));
    btn.classList.add("on");
    onSelect(btn.textContent);
    updatePageWaHref();
  };
}

function getActiveCustomSize() {
  const w = document.getElementById("customW").value.trim();
  const l = document.getElementById("customL").value.trim();
  return w && l ? `${w} × ${l} cm (自定义)` : state.selectedSize;
}

function updatePageWaHref() {
  const r = state.activeRug;
  if (!r) return;
  const text = `您好 ZARABI 织境，我想咨询地毯款号 ${r.k}（${rugDisplayTitle(r)} · ${rugMetaLine(r)}），材质倾向：${state.selectedMat}，期望尺寸：${getActiveCustomSize()}，边缘工艺：${state.selectedEdge}。请问报价与寄样安排？`;
  document.getElementById("pageWaBtn").href = `https://wa.me/${WA_PHONE}?text=${encodeURIComponent(text)}`;
}

function closeRugPage() {
  const page = document.getElementById("page");
  page.classList.remove("on");
  page.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open", "paged");
}

function initPageOverlay() {
  document.getElementById("pageBackBtn")?.addEventListener("click", closeRugPage);
  document.getElementById("pageBagBtn")?.addEventListener("click", openDrawer);

  document.getElementById("lightBar")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".light-btn");
    if (!btn) return;
    document.querySelectorAll("#lightBar .light-btn").forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");
    const frame = document.getElementById("pageFrame");
    frame.className = "page-oak-frame";
    if (btn.dataset.light !== "neutral") frame.classList.add(`light-${btn.dataset.light}`);
  });

  ["customW", "customL"].forEach((id) => document.getElementById(id)?.addEventListener("input", updatePageWaHref));

  document.getElementById("pageAddBagBtn")?.addEventListener("click", () => {
    if (!state.activeRug) return;
    addToBag(state.activeRug, `${getActiveCustomSize()} · ${state.selectedEdge}`);
  });

  document.querySelectorAll(".acc-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const acc = btn.closest(".acc");
      const open = acc.classList.toggle("open");
      btn.querySelector("span:last-child").textContent = open ? "−" : "+";
    });
  });

  document.getElementById("relatedGrid")?.addEventListener("click", (e) => {
    const card = e.target.closest(".zcard");
    if (!card) return;
    const rug = RUGS.find((r) => r.s === card.dataset.slug);
    if (rug) openRugPage(rug);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (document.getElementById("page").classList.contains("on")) closeRugPage();
      closeDrawer();
      closePrivacy();
    }
  });
}

// ==================== SAMPLE BAG DRAWER ====================
function addToBag(rug, specText = "") {
  const spec = specText || (rug.ln === "atelier" ? "200 × 300 cm · 按需定制" : "常规尺寸 · 预约寄样");
  const existing = state.bag.find((b) => b.slug === rug.s && b.spec === spec);
  if (existing) existing.qty += 1;
  else {
    state.bag.push({
      slug: rug.s, sku: rug.k, title: rugDisplayTitle(rug), meta: rugMetaLine(rug),
      thumb: rug.localImg || rug.t, spec, qty: 1
    });
  }
  saveBag();
  renderBag();
  renderCatalog();
  showToast(`已将 ${rug.k} 加入选样盒`);
}

function formatBagText(extraHeader = "") {
  const lines = [];
  if (extraHeader) lines.push(extraHeader, "");
  if (state.bag.length > 0) {
    lines.push("【ZARABI 织境 · 选样盒清单】");
    state.bag.forEach((item, idx) => {
      lines.push(`${idx + 1}. 款号 ${item.sku}（${item.title} | ${item.meta}）× ${item.qty} | 规格：${item.spec}`);
    });
  } else {
    lines.push("您好 ZARABI 织境，我想预约地毯实物寄样与项目报价咨询。");
  }
  return lines.join("\n");
}

function renderBag() {
  const total = state.bag.reduce((sum, b) => sum + b.qty, 0);
  ["bagCount", "pageBagCount"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = total;
    el.classList.toggle("on", total > 0);
  });
  document.getElementById("drawerCount").textContent = total;
  document.getElementById("contactBagSummary").textContent = `已选 ${total} 件（${state.bag.length} 款地毯）`;

  const list = document.getElementById("drawerList");
  if (state.bag.length === 0) {
    list.innerHTML = `<div style="padding:48px 12px;text-align:center;color:var(--ink-60);font-family:var(--mono);font-size:11.5px;">YOUR SAMPLE BAG IS EMPTY</div>`;
    return;
  }

  list.innerHTML = state.bag.map((item, idx) => `
    <div class="bag-item" data-idx="${idx}">
      <img src="${item.thumb}" alt="${item.sku}">
      <div style="flex:1">
        <div class="bag-item-sku">${item.sku}</div>
        <div class="bag-item-title">${item.title}</div>
        <div class="bag-item-spec">${item.spec}</div>
        <div class="bag-item-acts">
          <button class="qty-btn" data-act="dec" type="button">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" data-act="inc" type="button">+</button>
          <button class="bag-remove" data-act="rm" type="button">移除</button>
        </div>
      </div>
    </div>
  `).join("");
}

function openDrawer() {
  document.getElementById("drawer").classList.add("on");
  document.getElementById("drawer").setAttribute("aria-hidden", "false");
  document.getElementById("drawerBackdrop").classList.add("on");
}

function closeDrawer() {
  document.getElementById("drawer").classList.remove("on");
  document.getElementById("drawer").setAttribute("aria-hidden", "true");
  document.getElementById("drawerBackdrop").classList.remove("on");
}

function initDrawer() {
  document.getElementById("openBagBtn")?.addEventListener("click", openDrawer);
  document.getElementById("footerOpenBag")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

  document.getElementById("drawerList")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const idx = Number(btn.closest(".bag-item").dataset.idx);
    const act = btn.dataset.act;
    if (act === "inc") state.bag[idx].qty += 1;
    if (act === "dec") { state.bag[idx].qty -= 1; if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1); }
    if (act === "rm") state.bag.splice(idx, 1);
    saveBag(); renderBag(); renderCatalog();
  });

  document.getElementById("drawerWaBtn")?.addEventListener("click", () => {
    window.open(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(formatBagText())}`, "_blank", "noopener");
  });

  document.getElementById("drawerCopyBtn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(formatBagText()); showToast("选样清单已复制"); }
    catch { showToast("复制失败，请使用 WhatsApp 发送"); }
  });

  document.getElementById("drawerClearBtn")?.addEventListener("click", () => {
    state.bag = []; saveBag(); renderBag(); renderCatalog(); showToast("已清空选样盒");
  });

  renderBag();
}

// ==================== WEAVE DENSITY STUDIO ====================
function initWeaveStudio() {
  const canvas = document.getElementById("weaveCanvas");
  const slider = document.getElementById("densityRange");
  const valLabel = document.getElementById("densityVal");
  const noteEl = document.getElementById("craftNote");
  const craftLabel = document.getElementById("studioCraftLabel");
  const lightLabel = document.getElementById("studioLightLabel");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const CRAFT_INFO = {
    tufted: {
      title: "手工枪刺 · HAND-TUFTED",
      note: "用气动枪将纱线逐簇植入底布，绒面饱满，适合大胆的图形与异形轮廓。支持腈纶、羊毛、竹纤维与天丝按比例混纺。",
      jitter: 0.22, sheen: 0.55, palette: ["#F3E1C3", "#D3AA72", "#C47D61", "#FCEB93"]
    },
    knotted: {
      title: "手工打结 · HAND-KNOTTED",
      note: "织工在经线上逐一打结。结越密，图案越细腻，一张地毯往往需要数月。印度与传统工坊代表工艺，极具收藏价值。",
      jitter: 0.34, sheen: 0.35, palette: ["#E8D5B7", "#A37E53", "#6C4E3C", "#FBE46D"]
    },
    machine: {
      title: "精密机织 · JACQUARD MACHINE",
      note: "提花织机精准复现图案，交期稳定，绒面平整紧致。适合土耳其、比利时臻选系列及酒店与大型项目批量采购。",
      jitter: 0.04, sheen: 0.45, palette: ["#EFE3CE", "#9A8E7D", "#586877", "#F7D2D1"]
    }
  };

  let craft = "tufted", density = Number(slider.value), lightX = 0.35, lightY = 0.28;

  function draw() {
    const w = canvas.width, h = canvas.height;
    if (!w || !h) return;
    ctx.fillStyle = "#221D31";
    ctx.fillRect(0, 0, w, h);

    const cfg = CRAFT_INFO[craft];
    const cols = Math.max(12, Math.round(density * 0.62));
    const rows = Math.max(9, Math.round(cols * (h / w)));
    const cw = w / cols, ch = h / rows;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const nx = (x + 0.5) / cols, ny = (y + 0.5) / rows;
        const dist = Math.abs(nx - 0.5) * 1.15 + Math.abs(ny - 0.5);
        const wave = Math.sin(nx * 10 + ny * 6) * 0.08;
        let colorIdx = 0;
        if (dist + wave < 0.24) colorIdx = 3;
        else if (dist + wave < 0.42) colorIdx = 2;
        else if (dist + wave < 0.62) colorIdx = 1;

        const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const rand = seed - Math.floor(seed);
        const jx = (rand - 0.5) * cw * cfg.jitter;
        const jy = (((rand * 7) % 1) - 0.5) * ch * cfg.jitter;
        const ldist = Math.hypot(nx - lightX, ny - lightY);
        const glow = Math.max(0.32, 1.15 - ldist * 1.15);

        ctx.save();
        ctx.translate(x * cw + cw * 0.5 + jx, y * ch + ch * 0.5 + jy);
        ctx.fillStyle = cfg.palette[colorIdx];
        ctx.globalAlpha = Math.min(1, glow * (0.72 + cfg.sheen * 0.35));
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(1.2, cw * (craft === "machine" ? 0.38 : 0.44)), Math.max(1.2, ch * (craft === "knotted" ? 0.32 : 0.42)), (rand - 0.5) * cfg.jitter, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(300, Math.round(rect.width * dpr));
    canvas.height = Math.max(200, Math.round(rect.height * dpr));
    draw();
  }

  new ResizeObserver(() => requestAnimationFrame(resize)).observe(canvas.parentElement);

  document.getElementById("craftTabs")?.addEventListener("click", (e) => {
    const btn = e.target.closest(".craft-tab");
    if (!btn) return;
    document.querySelectorAll("#craftTabs .craft-tab").forEach((b) => b.classList.remove("on"));
    btn.classList.add("on");
    craft = btn.dataset.craft;
    noteEl.textContent = CRAFT_INFO[craft].note;
    craftLabel.textContent = CRAFT_INFO[craft].title;
    draw();
  });

  slider?.addEventListener("input", () => { density = Number(slider.value); valLabel.textContent = `${density} 簇 / inch²`; draw(); });
  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    lightX = (e.clientX - rect.left) / rect.width;
    lightY = (e.clientY - rect.top) / rect.height;
    const deg = Math.round(Math.atan2(lightY - 0.5, lightX - 0.5) * (180 / Math.PI) + 180);
    lightLabel.textContent = `侧光角度 ${deg}° · 实时绒面反光`;
    draw();
  });

  resize();
}

// ==================== CONTACT & PRIVACY ====================
function closePrivacy() {
  const m = document.getElementById("privacyModal");
  m?.classList.remove("on");
  m?.setAttribute("aria-hidden", "true");
}

function initContactAndMisc() {
  const form = document.getElementById("contactForm");
  function buildInquiryText() {
    const header = [
      "您好 ZARABI 织境，这是来自独立站的项目与寄样咨询：",
      `• 姓名/机构：${document.getElementById("cfName").value.trim() || "未填写"}`,
      `• 项目类型：${document.getElementById("cfType").value}`,
      `• 联系方式：${document.getElementById("cfContact").value.trim() || "未填写"}`,
      `• 预计尺寸/数量：${document.getElementById("cfSize").value.trim() || "待沟通"}`,
      `• 补充说明：${document.getElementById("cfNotes").value.trim() || "无"}`
    ].join("\n");
    return formatBagText(header);
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    window.open(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(buildInquiryText())}`, "_blank", "noopener");
    showToast("正在打开 WhatsApp 发送您的定制需求…");
  });

  document.getElementById("copyBriefBtn")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(buildInquiryText()); showToast("需求文案与选样清单已复制"); }
    catch { showToast("复制失败，请使用 WhatsApp 发送"); }
  });

  document.getElementById("openPrivacyBtn")?.addEventListener("click", () => {
    const m = document.getElementById("privacyModal");
    m.classList.add("on");
    m.setAttribute("aria-hidden", "false");
  });
  document.getElementById("closePrivacyBtn")?.addEventListener("click", closePrivacy);
  document.getElementById("privacyModal")?.addEventListener("click", (e) => { if (e.target.id === "privacyModal") closePrivacy(); });

  document.getElementById("langToggle")?.addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    applyLanguage();
  });

  const nav = document.getElementById("topNav");
  window.addEventListener("scroll", () => {
    nav?.classList.toggle("scrolled", window.scrollY > 36);
  }, { passive: true });
}

// ==================== BOOTSTRAP ====================
const fontsReady = document.fonts && document.fonts.ready
  ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))])
  : Promise.resolve();

fontsReady.then(() => {
  init3DGallery();
  initCuratedWall();
  initCatalog();
  initPageOverlay();
  initDrawer();
  initWeaveStudio();
  initContactAndMisc();
});
