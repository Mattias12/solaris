const $ = (s) => document.querySelector(s),
  c = space.getContext("2d"),
  names = "Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune".split(
    " ",
  ),
  radii = [55, 9, 16, 18, 13, 44, 36, 24, 23],
  dist = [0, 115, 185, 250, 325, 435, 555, 620, 700];
const icons = {
  settings: "M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6M17 14v6",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-11v1",
  full: "M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  reset: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5",
  date: "M3 6h18v15H3zM3 10h18M7 3v5m10-5v5",
  back: "M12 6l-8 6 8 6zm9 0-8 6 8 6z",
  forward: "M3 6l8 6-8 6zm9 0 8 6-8 6z",
  play: "M6 4l13 8-13 8z",
  pause: "M6 5h4v14H6zm8 0h4v14h-4z",
  overview:
    "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M2 19 22 5",
};
function icon(id, size = 19) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24"><path fill="' +
    (/play|pause|back|forward/.test(id) ? "currentColor" : "none") +
    '" d="' +
    icons[id] +
    '"/></svg>'
  );
}
for (let key in icons)
  $("#" + key)?.insertAdjacentHTML("afterbegin", icon(key));
const imgs = names.map((name, i) => {
  let im = new Image();
  im.src = "maps/" + i + ".webp";
  return im;
});
// Orthographic sphere with inverse texture mapping in inspection mode.
let longitude = 0,
  latitude = 0;
// Screen-to-body transform. Its second row is the projected south pole.
function initialSaturn() {
  return new DOMMatrix()
    .rotateAxisAngle(1, 0, 0, Math.asin(0.33) / rad)
    .rotate(0, 0, 0.33 / rad);
}
let saturn = initialSaturn();
const surfaces = new Map();
function sphere(i) {
  if (!surfaces.has(i)) {
    let im = new Image();
    surfaces.set(i, {});
    im.onload = () => {
      let ctx = document.createElement("canvas").getContext("2d");
      ctx.canvas.width = 1024;
      ctx.canvas.height = 512;
      ctx.drawImage(im, 0, 0);
      surfaces.set(i, { pixels: ctx.getImageData(0, 0, 1024, 512).data });
      draw();
    };
    im.src = "maps/" + i + ".jpg";
  }
  let surface = surfaces.get(i);
  if (!surface.pixels) return imgs[i];
  let key = i === 6 ? saturn.toString() : longitude + "," + latitude;
  if (surface.key === key) return surface.canvas;
  let ctx = document.createElement("canvas").getContext("2d");
  ctx.canvas.width = ctx.canvas.height = 600;
  let frame = ctx.createImageData(600, 600),
    a = cos(latitude),
    b = sin(latitude);
  const [xx, yx, zx, , xy, yy, zy, , xz, yz, zz] = saturn.toFloat64Array();
  for (let j = 0; j < 600; j++)
    for (let k = 0; k < 600; k++) {
      let x = (k - 299.5) / 300,
        y = (j - 299.5) / 300,
        z = 1 - x * x - y * y;
      if (z <= 0) continue;
      z = Math.sqrt(z);
      const X = i === 6 ? xx * x + xy * y + xz * z : x,
        Y = i === 6 ? yx * x + yy * y + yz * z : y * a + z * b,
        Z = i === 6 ? zx * x + zy * y + zz * z : z * a - y * b;
      let u =
        Math.floor(
          (Math.atan2(X, Z) + longitude) * 163 + (i === 3 ? 535 : 512),
        ) & 1023;
      let v = Math.floor(Math.asin(Math.max(-1, Math.min(1, Y))) * 162 + 256);
      let offset = 4 * (j * 600 + k),
        p = 4 * (1024 * v + u);
      let light =
        0.14 + 1.08 * Math.max(0, z * 0.58 - x * 0.63 - y * 0.48) ** 0.65;
      for (let ch = 0; ch < 3; ch++)
        frame.data[offset + ch] = i
          ? surface.pixels[p + ch] * light + (1 - z) ** 3 * (45 + 30 * ch)
          : (surface.pixels[p] ** 2 / 200) * [1.52, 0.89, 0.32][ch] +
            [70, 10, 0][ch];
      frame.data[offset + 3] = 255;
    }
  ctx.putImageData(frame, 0, 0);
  surface.key = key;
  return (surface.canvas = ctx.canvas);
}
function body(ctx, i, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  const inspecting = ctx === c && focusIndex === 6;
  let angle = -0.33,
    opening = -0.33;
  if (i === 6 && ctx === c) {
    const pose = inspecting
      ? saturn
      : initialSaturn()
          .rotateAxisAngle(0, 1, 0, (h - 0.28) / rad)
          .rotateAxisAngle(1, 0, 0, (0.512 - tilt) / rad);
    angle = Math.atan2(-pose.m12, pose.m22);
    opening = pose.m32;
  }
  if (i === 5) ctx.rotate(0.15);
  if (i === 6 && !inspecting) ctx.rotate(angle);
  if (!i) {
    let g = ctx.createRadialGradient(0, 0, r * 0.93, 0, 0, r * 3.9);
    ["#ffdf87", "#ff9a26aa", "#fe690435", "#ff660010", "#ff660000"].forEach(
      (k, j) => g.addColorStop([0, 0.04, 0.19, 0.49, 1][j], k),
    );
    ctx.fillStyle = g;
    ctx.fillRect(-4 * r, -4 * r, 8 * r, 8 * r);
  }
  function rings(a) {
    for (let j = 120; j < 224; j++) {
      ctx.beginPath();
      ctx.ellipse(
        0,
        0,
        (r * j) / 100,
        ((r * j) / 100) * Math.abs(opening),
        inspecting ? angle : 0,
        a,
        a + Math.PI,
      );
      ctx.strokeStyle =
        "rgba(234,211,174," +
        ((j > 192 && j < 201 ? 0.05 : j < 150 ? 0.16 : j > 200 ? 0.46 : 0.79) +
          0.13 * sin(j * 47)) +
        ")";
      ctx.lineWidth = r * 0.012;
      ctx.stroke();
    }
  }
  if (i === 6) rings(opening > 0 ? 0 : Math.PI);
  ctx.drawImage(
    ctx === c && focusIndex === i ? sphere(i) : imgs[i],
    -r,
    -r,
    r * 2,
    r * 2,
  );
  if (i === 6) rings(opening > 0 ? Math.PI : 0);
  ctx.restore();
}
let W,
  H,
  S,
  bg,
  focusIndex = -1,
  h = 0.28,
  tilt = 0.512,
  z = 1,
  time = Date.UTC(2035, 3, 30),
  playing = false,
  rate = 3,
  last = 0,
  hits = [];
const speeds = [-30, -7, -1, 1, 7, 30, 365],
  ms = 86400000;
function portrait() {
  return W < 760 && H > W * 1.32;
}
function size() {
  W = innerWidth;
  H = innerHeight;
  S = portrait()
    ? Math.min(W / 840, (H - 210) / 1350)
    : Math.min(W / 1390, (H - 185) / 670);
  let d = Math.min(devicePixelRatio, 2);
  space.width = W * d;
  space.height = H * d;
  space.style.width = W + "px";
  space.style.height = H + "px";
  c.scale(d, d);
  bg = document.createElement("canvas");
  bg.width = W;
  bg.height = H;
  let b = bg.getContext("2d");
  b.fillStyle = "#030610";
  b.fillRect(0, 0, W, H);
  for (let i = 0; i < (portrait() ? 145 : 500); i++) {
    let x = Math.random() * W,
      y = H * 0.75 - x * 0.36 + (Math.random() + Math.random() - 1) * H * 0.5,
      r = 20 + Math.random() * 160,
      g = b.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, i % 2 ? "#345da109" : "#66528f06");
    g.addColorStop(1, "#18294000");
    b.fillStyle = g;
    b.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < (W * H) / 165; i++) {
    let x = Math.random() * W,
      y = Math.random() * H,
      r = Math.random() ** 6 * 1.1 + 0.35;
    b.globalAlpha = Math.random() * 0.75 + 0.15;
    b.fillStyle = i % 3 ? "#c4ddff" : "white";
    if (r > 1.35) {
      b.shadowBlur = 5;
      b.shadowColor = "#7abaff";
    }
    b.fillRect(x, y, r, r);
    b.shadowBlur = 0;
  }
  draw();
}
const rocks = Array.from({ length: 3100 }, () => {
  let a = Math.random() * 6.28,
    r = 375 + (Math.random() + Math.random() - 1) * 49;
  return [r * cos(a), r * sin(a), (Math.random() - 0.5) * 14];
});
function draw() {
  c.drawImage(bg, 0, 0);
  let mobile = W < 760,
    k = S * z,
    ox = W / 2,
    oy = (H - 95) / 2,
    zoomed = focusIndex >= 0;
  let roll = portrait() ? 1.44 : 0.14;
  function project([x, y, v], m = 1) {
    let u = x * cos(h) - y * sin(h),
      q = x * sin(h) + y * cos(h),
      b = -q * sin(tilt) - v * cos(tilt);
    return [
      ox + (u * cos(roll) + b * sin(roll)) * k * m,
      oy + (b * cos(roll) - u * sin(roll)) * k * m,
      (v * sin(tilt) - q * cos(tilt)) * m,
    ];
  }
  let objs = names.map((name, i) => {
    let o = i ? orbit(i, time) : null,
      m = i ? (scale.checked ? 700 / 30.07 : dist[i] / o.a) : 1;
    return { i, name, o, m, p: project(o ? o.pos : [0, 0, 0], m) };
  });
  if (zoomed) {
    let obj = objs[focusIndex];
    ox += (mobile ? W / 2 : W * 0.62) - obj.p[0];
    oy += (mobile ? (H - 290) * 0.46 : H * 0.42) - obj.p[1];
    for (let a of objs) a.p = project(a.o ? a.o.pos : [0, 0, 0], a.m);
  }
  if (paths.checked)
    for (let { o, m } of objs.slice(1)) {
      c.beginPath();
      for (let j = 0; j <= 240; j++) {
        let [x, y] = project(o.at((j * Math.PI) / 120), m);
        c.lineTo(x, y);
      }
      c.strokeStyle = "#a8c6f34d";
      c.lineWidth = 0.85;
      c.stroke();
    }
  if (belt.checked) {
    c.fillStyle = "#c9c3b570";
    for (let rock of rocks) {
      let [x, y] = project(rock, scale.checked ? 0.17 : 1);
      c.fillRect(x, y, mobile ? 0.55 : 1, mobile ? 0.55 : 1);
    }
  }
  hits = [];
  for (let {
    i,
    p: [x, y],
  } of objs.sort((a, b) => a.p[2] - b.p[2])) {
    let r = radii[i] * Math.pow(S, 0.72) * Math.pow(z, 0.46);
    if (scale.checked && !zoomed)
      r = Math.min(r, [3, 1, 1, 1, 1, 10, 8, 5, 5][i] * k);
    if (zoomed && i !== focusIndex) continue;
    if (zoomed)
      r =
        (Math.min(W * (mobile ? 0.21 : 0.16), H * 0.18) *
          (i === 6 ? 0.82 : 1) *
          z) /
        4;
    if (x < -r * 3 || x > W + r * 3) continue;
    body(c, i, x, y, r);
    hits.push({ x, y, r, i });
  }
  if (labels.checked && !zoomed)
    for (let { x, y, r, i } of hits) {
      if (scale.checked && i > 0 && i < 5 && k < 4) continue;
      c.font = (mobile ? 11 : 14) + "px Arial";
      c.textAlign = "center";
      c.shadowColor = "black";
      c.shadowBlur = 5;
      c.fillStyle = "#e1e8f4";
      c.fillText(
        names[i],
        x,
        mobile && !i ? y - r - 7 : y + r + (mobile ? 14 : 21),
      );
      c.shadowBlur = 0;
    }
}
const facts = [
  [
    "G-type star",
    1392700,
    "Hydrogen fusion in the core powers the Sun. Its light takes about eight minutes to reach Earth.",
  ],
  [
    "Terrestrial planet",
    4879,
    "A solar day on Mercury lasts two of its years.",
  ],
  [
    "Terrestrial planet",
    12104,
    "A thick carbon dioxide atmosphere makes Venus the hottest planet in the solar system.",
  ],
  [
    "Terrestrial planet",
    12742,
    "Liquid water covers about 71% of Earth’s surface.",
  ],
  [
    "Terrestrial planet",
    6779,
    "Iron oxides in the dust give Mars its distinctive red color.",
  ],
  [
    "Gas giant",
    139820,
    "The Great Red Spot is a vast, long-lived storm in Jupiter’s southern hemisphere.",
  ],
  [
    "Gas giant",
    116460,
    "Saturn’s rings contain countless pieces of water ice, from tiny grains to mountain-sized chunks.",
  ],
  [
    "Ice giant",
    50724,
    "An axial tilt of about 98° makes Uranus appear to roll along its orbit.",
  ],
  ["Ice giant", 49244, "Winds in Neptune’s atmosphere can exceed 2,000 km/h."],
];
function select(i) {
  longitude = latitude = 0;
  if (i === 6) saturn = initialSaturn();
  focusIndex = i;
  z = i < 0 ? 1 : 4;
  if (i < 0) {
    h = 0.28;
    tilt = 0.512;
  }
  details.hidden = i < 0;
  about.hidden = views.hidden = true;
  document
    .querySelectorAll("nav button")
    .forEach((b, j) => b.classList.toggle("active", j === i + 1));
  if (i >= 0) {
    let [type, d, desc] = facts[i];
    details.innerHTML =
      "<button class=close>×</button><strong>" +
      type.toUpperCase() +
      "</strong><h1>" +
      names[i] +
      "</h1><p>" +
      desc +
      "</p><article><span>Mean diameter</span>" +
      d.toLocaleString("en-US") +
      " km</article>" +
      (i
        ? "<article><span>Orbital period</span>" +
          [
            0,
            "88 days",
            "224.7 days",
            "365.26 days",
            "687 days",
            "11.86 years",
            "29.46 years",
            "84 years",
            "164.8 years",
          ][i] +
          "</article><article><span>Distance to Sun</span><output></output></article>"
        : "");
    $("#details button").onclick = () => select(-1);
  }
  update();
}
function update() {
  day.value = new Date(time).toISOString().slice(0, 10);
  $("#date span").textContent = new Date(time).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  speed.textContent =
    speeds[rate] + " day" + (Math.abs(speeds[rate]) === 1 ? "" : "s") + "/s ▾";
  play.innerHTML = icon(playing ? "pause" : "play", 16);
  play.title = playing ? "Pause" : "Play";
  if (focusIndex > 0)
    $("output").textContent =
      Math.hypot(...orbit(focusIndex, time).pos).toFixed(3) + " AU";
  draw();
}
function tick(now) {
  if (playing) {
    time += Math.min((now - last) / 1000, 0.12) * ms * speeds[rate];
    let t = Math.max(Date.UTC(1800, 0), Math.min(Date.UTC(2051, 0) - 1, time));
    if (t !== time) playing = false;
    time = t;
    update();
  }
  last = now;
  requestAnimationFrame(tick);
}
play.onclick = () => {
  playing = !playing;
  update();
};
back.onclick = () => {
  rate = Math.max(0, rate - 1);
  update();
};
forward.onclick = () => {
  rate = Math.min(6, rate + 1);
  update();
};
speed.onclick = () => {
  rate = (rate + 1) % 7;
  update();
};
today.onclick = () => {
  time = Date.now();
  update();
};
day.onchange = () => {
  if (day.value && day.validity.valid) {
    time = day.valueAsNumber;
    update();
  } else update();
};
settings.onclick = () => {
  views.hidden = !views.hidden;
  about.hidden = true;
};
help.onclick = () => {
  about.hidden = !about.hidden;
  views.hidden = true;
};
$("#about button").onclick = () => (about.hidden = true);
full.onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
if (!document.fullscreenEnabled) full.hidden = true;
views.onchange = () => {
  if (scale.checked && focusIndex < 0 && z < 1) z = 1;
  draw();
};
function zoom(f) {
  z = Math.min(focusIndex < 0 ? 60 : 10, Math.max(0.4, z * f));
  draw();
}
plus.onclick = () => zoom(1.35);
minus.onclick = () => zoom(1 / 1.35);
reset.onclick = () => select(-1);
space.onwheel = (e) => {
  e.preventDefault();
  zoom(Math.exp(-e.deltaY * 0.001));
};
let touches = new Map(),
  drag = false;
function gap() {
  let [a, b] = touches.values();
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1;
}
space.onpointerdown = (e) => {
  space.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
  drag = touches.size > 1;
  about.hidden = views.hidden = true;
};
space.onpointermove = (e) => {
  let a = touches.get(e.pointerId);
  if (!a) {
    space.style.cursor = pick(e) ? "pointer" : "grab";
    return;
  }
  if (touches.size === 2) {
    let g = gap();
    touches.set(e.pointerId, e);
    zoom(gap() / g);
    return;
  }
  let dx = e.clientX - a.clientX,
    dy = e.clientY - a.clientY;
  if (!drag && Math.hypot(dx, dy) < 3) return;
  drag = true;
  if (focusIndex === 6) {
    saturn.rotateAxisAngleSelf(dy, -dx, 0, (Math.hypot(dx, dy) * 0.007) / rad);
  } else if (focusIndex >= 0) {
    longitude -= dx * 0.007;
    latitude = Math.max(-1.57, Math.min(1.57, latitude - dy * 0.007));
  } else {
    h += dx * 0.006;
    tilt = Math.max(-1.57, Math.min(1.57, tilt + dy * 0.005));
  }
  touches.set(e.pointerId, e);
  draw();
};
function pick(e) {
  return hits
    .slice()
    .reverse()
    .find(
      ({ x, y, r }) =>
        Math.hypot(x - e.clientX, y - e.clientY) < Math.max(14, r + 4),
    );
}
space.onpointerup = (e) => {
  touches.delete(e.pointerId);
  if (!drag && pick(e)) select(pick(e).i);
};
space.onpointercancel = (e) => touches.delete(e.pointerId);
onkeydown = (e) => {
  if (e.key === "Escape") select(-1);
  if (e.code === "Space" && e.target === document.body) play.click();
};
Promise.all(imgs.map((im) => im.decode())).then(() => {
  ["Overview", ...names].forEach((name, j) => {
    let b = document.createElement("button");
    b.innerHTML = j
      ? '<canvas width=108 height=84 style="width:54px;height:42px"></canvas>'
      : icon("overview", 32);
    if (j)
      body(
        b.firstChild.getContext("2d"),
        j - 1,
        54,
        42,
        [30, 16, 24, 26, 21, 34, 24, 27, 26][j - 1],
      );
    b.append(name);
    b.onclick = () => select(j - 1);
    $("nav").append(b);
  });
  onresize = size;
  size();
  select(-1);
  requestAnimationFrame(tick);
});
