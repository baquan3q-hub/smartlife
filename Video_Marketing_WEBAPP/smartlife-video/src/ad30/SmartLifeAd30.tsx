// SmartLife 30s ad — "Một ngày của sinh viên". Built from the approved storyboard
// (Smartife_New Version 11-2026/storyboard/storyboard.png). One continuous camera: every shot turns into the next,
// no cuts and no cross-dissolves between shots. All screenshots come from public/ad30 (privacy-cleaned copies).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { KineticText, gradientText } from "../components/Text";
import { C, fontFamily } from "../theme";

export const AD30_FRAMES = 900; // 30s @ 30fps, 120 BPM → 15 frames per beat, 60 per bar

// ───────────────────────── timing (frames). Re-time here; sound follows automatically. ─────────────────────────
const T = {
  // 1 hook
  line1: 4, line2: 34, logoIn: 46, brand: 50, cursorIn: 58, cursorOnLogo: 92, click: 98, zoom0: 104, zoom1: 130,
  // 2 07:00 kanban
  head2: 130, grab: 152, dragEnd: 196, drop: 198, pull0: 222, pull1: 262,
  // 3 tunnel
  w1: 246, w2: 261, w3: 276, w4: 291, wOut: 346,
  // 4 12:30 telegram
  phoneIn: 345, phoneSet: 374, reveal0: 376, reveal1: 402, ticks: [386, 391, 396], chip: 398, streak0: 410, streak1: 428,
  // 5 finance
  cardOpen0: 428, cardOpen1: 442, fill0: 432, fill1: 458, toGpa0: 470, toGpa1: 490,
  // 6 GPA
  count0: 490, count1: 522, tick: 522, flip0: 530, flipMid: 540, flip1: 560,
  // 7 AI
  panelIn: 538, aiClick: 570, cards: 575, phone7: 592, out7: 645, note0: 642, note1: 668,
  // 8 journal
  panel8: 650, chart0: 676, chart1: 708, chips8: [680, 688, 696], out8: 708, toTile: 728,
  // 9 payoff
  words: [722, 737, 752, 767], gather0: 772, gather1: 784,
  // 10 end card
  mark: 784, word: 786, glint: 800, cta: 800, pill: 812, type: 822, end: 900,
};

// ───────────────────────── helpers ─────────────────────────
const EO = Easing.bezier(0.16, 1, 0.3, 1); // fast, then slow for longer
const EIO = Easing.bezier(0.65, 0, 0.35, 1);
const EI = Easing.bezier(0.6, 0, 0.9, 0.4); // accelerate away
const r = (f: number, a: number, b: number, e = EO) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const SHADOW = "0 50px 100px -30px rgba(47,107,255,.35), 0 18px 40px -16px rgba(14,21,37,.25)";
const BG = `radial-gradient(1200px 700px at 50% 55%, #EAF0FF 0%, ${C.bg} 60%)`;

const IMG = {
  visualboard: { src: "ad30/visualboard.jpg", w: 2800, h: 1596 },
  kanban: { src: "ad30/kanban.jpg", w: 2794, h: 1596 },
  finance: { src: "ad30/finance.jpg", w: 2777, h: 1596 },
  gpa: { src: "ad30/gpa.jpg", w: 2800, h: 1603 },
  ai: { src: "ad30/ai.jpg", w: 2266, h: 1599 },
  career: { src: "ad30/career.jpg", w: 2800, h: 1596 },
  journal: { src: "ad30/journal.jpg", w: 2801, h: 1592 },
  sticky: { src: "ad30/sticky.jpg", w: 2780, h: 1585 },
  telegram: { src: "ad30/telegram.jpg", w: 1179, h: 2556 },
  companion: { src: "ad30/companion.jpg", w: 1179, h: 2556 },
  financePhone: { src: "ad30/finance-phone.jpg", w: 1179, h: 2556 },
};
type ImgKey = keyof typeof IMG;
type Box = [number, number, number, number];
const shotH = (img: ImgKey, b: Box, w: number) => ((b[3] - b[1]) * IMG[img].h * w) / ((b[2] - b[0]) * IMG[img].w);

/** Region `box` (fractions of the image) shown at width `w`. Children are overlays in the shot's own box (not clipped). */
const Shot: React.FC<{ img: ImgKey; box: Box; w: number; x?: number; y?: number; radius?: number; shadow?: boolean; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  img, box, w, x = 0, y = 0, radius = 22, shadow = true, style, children,
}) => {
  const I = IMG[img];
  const iw = w / (box[2] - box[0]);
  const ih = (iw * I.h) / I.w;
  const h = (box[3] - box[1]) * ih;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: radius, background: "#fff", boxShadow: shadow ? SHADOW : undefined }}>
        <Img src={staticFile(I.src)} style={{ position: "absolute", width: iw, height: ih, left: -box[0] * iw, top: -box[1] * ih, maxWidth: "none" }} />
      </div>
      {children}
    </div>
  );
};

const Phone: React.FC<{ img: ImgKey; h: number; x: number; y: number; style?: React.CSSProperties; pos?: string; children?: React.ReactNode }> = ({ img, h, x, y, style, pos = "top", children }) => {
  const s = h / 1060;
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, width: h * 0.4615, height: h, background: "#0B0E14", borderRadius: 78 * s, padding: 16 * s,
        boxShadow: "0 60px 120px -30px rgba(47,107,255,.45), 0 20px 50px -20px rgba(0,0,0,.5), inset 0 0 0 3px #3a3f4b, inset 0 0 0 6px #111",
        ...style,
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 62 * s, overflow: "hidden", background: "#fff" }}>
        <Img src={staticFile(IMG[img].src)} style={{ position: "absolute", left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
        {children}
      </div>
      <div style={{ position: "absolute", left: "50%", top: 30 * s, width: 150 * s, height: 42 * s, marginLeft: -75 * s, borderRadius: 21 * s, background: "#000" }} />
    </div>
  );
};

/** The logo's glass square only (the PNG's grey canvas is cropped away). */
const Logo: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => {
  const k = size / 765;
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: "24%", overflow: "hidden", flex: "none", ...style }}>
      <Img src={staticFile("ad30/logo.png")} style={{ position: "absolute", width: 1024 * k, left: -130 * k, top: -130 * k, maxWidth: "none" }} />
    </div>
  );
};

/** One of the four logo tiles: 0 blue chart, 1 green check, 2 purple calendar, 3 teal target. */
const TILE_XY = [[165, 165], [525, 165], [165, 525], [525, 525]];
const Tile: React.FC<{ q: number; size: number; style?: React.CSSProperties }> = ({ q, size, style }) => {
  const s = size / 335;
  return (
    <div style={{ position: "absolute", width: size, height: size, borderRadius: "26%", overflow: "hidden", ...style }}>
      <Img src={staticFile("ad30/logo.png")} style={{ position: "absolute", width: 1024 * s, left: -TILE_XY[q][0] * s, top: -TILE_XY[q][1] * s, maxWidth: "none" }} />
    </div>
  );
};

const CursorSvg: React.FC<{ size?: number }> = ({ size = 96 }) => (
  <svg width={size} height={size * (34 / 24)} viewBox="0 0 24 34" style={{ display: "block", filter: "drop-shadow(0 10px 14px rgba(0,0,0,.3))" }}>
    <path d="M2 1 L2 26 L8 20.5 L12.5 31 L16.5 29.2 L12.2 19 L20.5 19 Z" fill="#fff" stroke="#0E1525" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);
// the arrow's tip sits at (2,1) of the 24×34 viewBox
const TIP = { x: (2 / 24) * 96, y: (1 / 34) * 96 * (34 / 24) };

/** Headline + orange clock at the top of a feature shot. */
const Head: React.FC<{ text: string; at: number; out: number; clock?: string }> = ({ text, at, out, clock }) => {
  const f = useCurrentFrame();
  if (f < at - 2 || f > out + 2) return null;
  const c = r(f, at - 4, at + 8) * (1 - r(f, out - 8, out, EIO));
  return (
    <>
      {clock ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 20, textAlign: "center", fontWeight: 600, fontSize: 34, color: C.orange, letterSpacing: 2, fontVariantNumeric: "tabular-nums", opacity: c, filter: `blur(${(1 - c) * 8}px)`, transform: `translateY(${(1 - c) * 10}px)` }}>
          {clock}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 64, display: "flex", justifyContent: "center" }}>
        <KineticText text={text} at={at} out={out} size={66} weight={600} align="center" stagger={2} />
      </div>
    </>
  );
};

// ───────────────────────── 1 · hook ─────────────────────────
const LOGO_C = { x: 1014, y: 590 }; // centre of the inline logo (checked on stills)
const zoomOf = (f: number) => r(f, T.zoom0, T.zoom1, Easing.bezier(0.55, 0, 0.25, 1));

const CHIPS: [string, string, number, number, number][] = [
  ["Lịch học", C.purple, 210, 170, -8], ["Excel chi tiêu", C.green, 1480, 150, 6], ["Ghi chú", C.orange, 120, 760, 5],
  ["Bảng điểm", C.blue, 1560, 790, -6], ["To-do", C.red, 760, 140, 3], ["Nhật ký", C.teal, 1180, 930, -4],
  ["Chatbot AI", C.purple, 420, 940, 7], ["Pomodoro", C.red, 1640, 470, 9],
];

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  if (f > T.zoom1) return null;
  const z = zoomOf(f);
  const logoIn = r(f, T.logoIn, T.logoIn + 14);
  return (
    <AbsoluteFill style={{ transformOrigin: `${LOGO_C.x}px ${LOGO_C.y}px`, transform: `scale(${1 + 5 * z * z})`, filter: `blur(${z * 10}px)`, opacity: 1 - r(f, T.zoom0 + 10, T.zoom1 - 2, Easing.linear) }}>
      {CHIPS.map(([t, col, x, y, rot], i) => {
        const a = r(f, i * 2, i * 2 + 16);
        return (
          <div key={t} style={{
            position: "absolute", left: x - f * 0.35 - (1 - a) * 40, top: y, transform: `rotate(${rot}deg)`, opacity: 0.6 * a,
            filter: `blur(${[3, 1, 0][i % 3] + (1 - a) * 8}px)`, padding: "16px 26px", borderRadius: 18, background: "#fff", fontWeight: 500, fontSize: 26,
            color: C.muted, boxShadow: "0 20px 40px -18px rgba(14,21,37,.25)", display: "flex", gap: 12, alignItems: "center",
          }}>
            <i style={{ width: 14, height: 14, borderRadius: 4, background: col, display: "block" }} />
            {t}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
        <KineticText text="Một ngày, **tám app**, tám lần chuyển tab." at={T.line1} size={84} weight={600} stagger={3} style={{ letterSpacing: -3 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
        <KineticText text="Hoặc chỉ một" at={T.line2} size={84} weight={600} color={C.muted} stagger={3} style={{ letterSpacing: -3 }} />
        <Logo size={140} style={{ opacity: logoIn, filter: `blur(${(1 - logoIn) * 10}px)`, transform: `translateY(${(1 - logoIn) * 30}px)`, marginRight: 30 }} />
        <KineticText text="**SmartLife.**" at={T.brand} size={84} weight={600} style={{ letterSpacing: -3 }} />
      </div>
    </AbsoluteFill>
  );
};

/** The cursor is one object from the hook into the Kanban: it clicks the logo, rides the zoom, then drags a card. */
const KANBAN_BOX: Box = [0.075, 0.12, 0.72, 0.62];
const CARD_BOX: Box = [0.4125, 0.398, 0.5425, 0.525];
const CARD_W = 262;
const SLOT = { x: 990, y: 640 }; // where the card sits in the Doing column on screen
const DROP = { x: 1296, y: 712 }; // where it lands in Done
const GRAB = { x: 120, y: 60 }; // grab point inside the card

const Cursor: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.cursorIn || f > 232) return null;
  const keys = [T.cursorIn, T.cursorOnLogo, 134, 150, T.grab + 4, T.dragEnd, 206, 232];
  const xs = [1520, LOGO_C.x + 6, LOGO_C.x + 6, SLOT.x + GRAB.x, SLOT.x + GRAB.x, DROP.x + GRAB.x, DROP.x + GRAB.x, 1700];
  const ys = [1180, LOGO_C.y + 12, LOGO_C.y + 12, SLOT.y + GRAB.y, SLOT.y + GRAB.y, DROP.y + GRAB.y, DROP.y + GRAB.y, 1240];
  const x = interpolate(f, keys, xs, { easing: EIO, extrapolateRight: "clamp" });
  const y = interpolate(f, keys, ys, { easing: EIO, extrapolateRight: "clamp" });
  const press = (fr: number) => Math.sin(Math.PI * clamp01((f - fr) / 8));
  const s = 1 - 0.14 * (press(T.click) + press(T.grab - 2) * 0.6);
  return (
    <div style={{ position: "absolute", left: x - TIP.x, top: y - TIP.y, transformOrigin: `${TIP.x}px ${TIP.y}px`, transform: `scale(${s}) rotate(-8deg)`, zIndex: 50 }}>
      <CursorSvg />
    </div>
  );
};

// ───────────────────────── 2 · 07:00 one screen ─────────────────────────
const Day: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.zoom0 || f > T.pull1) return null;
  const z = zoomOf(f);
  // the portal: the logo's rounded square grows until it is the whole frame
  const size = 140 * Math.pow(2700 / 140, z);
  const rad = size * 0.24 * (1 - z);
  const L = LOGO_C.x - size / 2, Tp = LOGO_C.y - size / 2;
  const clip = z < 1 ? `inset(${Math.max(0, Tp)}px ${Math.max(0, 1920 - L - size)}px ${Math.max(0, 1080 - Tp - size)}px ${Math.max(0, L)}px round ${rad}px)` : undefined;
  // camera: lands from the zoom, keeps pushing slowly, then pulls back hard into the tunnel
  const pull = r(f, T.pull0, T.pull1, Easing.bezier(0.5, 0, 0.3, 1));
  const push = 1 + 0.04 * r(f, T.zoom1, T.pull0, Easing.linear);
  const scale = mix(0.72, 1, z) * push * mix(1, 0.1, pull);
  const lift = r(f, T.grab, T.grab + 8);
  const move = r(f, T.grab + 4, T.dragEnd, EIO);
  const land = r(f, T.drop, T.drop + 8);
  const lifted = f >= T.grab;
  const logoFade = 1 - r(f, T.zoom0, T.zoom0 + 12, Easing.linear);
  return (
    <AbsoluteFill style={{ clipPath: clip, background: z < 1 ? BG : undefined, opacity: 1 - r(f, T.pull1 - 12, T.pull1, Easing.linear) }}>
      <AbsoluteFill style={{ transformOrigin: z < 1 ? `${LOGO_C.x}px ${LOGO_C.y}px` : "960px 540px", transform: `scale(${scale})`, filter: `blur(${pull * 4}px)` }}>
        <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 45%" }}>
          <Shot img="visualboard" box={[0.07, 0.04, 0.98, 0.9]} w={1560} x={180} y={250} style={{ transform: "rotateX(18deg) rotateY(-8deg) translateZ(-420px)", filter: "blur(4px)", opacity: 0.85 }} />
          <Shot img="kanban" box={KANBAN_BOX} w={1240} x={340} y={330} style={{ transform: "rotateX(10deg) rotateY(-6deg)" }}>
            {lifted ? (
              <div style={{ position: "absolute", left: "52.3%", top: "55.6%", width: "20.2%", height: "25.4%", borderRadius: 12, background: "rgb(245,246,250)", border: `2px dashed rgba(47,107,255,${0.35 * (1 - land)})` }} />
            ) : null}
          </Shot>
        </div>
        {lifted ? (
          <Shot img="kanban" box={CARD_BOX} w={CARD_W} x={mix(SLOT.x, DROP.x, move)} y={mix(SLOT.y, DROP.y, move)} radius={14}
            style={{ transform: `rotate(${5 * lift * (1 - land)}deg) scale(${1 + 0.08 * lift * (1 - land)})`, transformOrigin: `${GRAB.x}px ${GRAB.y}px` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 14, boxShadow: `0 0 0 3px rgba(47,107,255,${lift * (1 - land)})` }} />
          </Shot>
        ) : null}
      </AbsoluteFill>
      {z < 1 ? (
        <div style={{ position: "absolute", left: L, top: Tp, opacity: logoFade }}>
          <Logo size={size} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ───────────────────────── 3 · tunnel ─────────────────────────
const DESK: ImgKey[] = ["finance", "gpa", "ai", "journal", "sticky", "career", "kanban", "visualboard"];
const PHONES: [ImgKey, string][] = [["financePhone", "top"], ["telegram", "bottom"], ["companion", "bottom"], ["financePhone", "40%"]];

const Tunnel: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.pull0 || f > T.phoneSet + 4) return null;
  const t = f - T.pull0;
  const exit = r(f, T.phoneIn - 5, T.phoneSet + 4, EIO);
  const R = 620;
  const panels: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const z = 650 - ((t * 15 + k * 1500) % 4500);
    const alpha = clamp01((650 - z) / 220) * clamp01((z + 3900) / 500);
    for (let i = 0; i < 8; i++) {
      const a = i * 45 + k * 22.5;
      const usePhone = (i + k) % 2 === 1;
      const [src, pos] = usePhone ? PHONES[(i + k) % 4] : [DESK[(i + k * 3) % 8], "top"];
      const w = usePhone ? 360 : 900, h = usePhone ? 780 : 520;
      panels.push(
        <div key={`${k}-${i}`} style={{
          position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, borderRadius: usePhone ? 46 : 20, overflow: "hidden", background: "#fff",
          border: usePhone ? "12px solid #0B0E14" : undefined, boxShadow: SHADOW, opacity: alpha,
          transform: `translateZ(${z}px) rotateZ(${a}deg) translateY(${-R}px) rotateX(-90deg) rotateZ(90deg)`,
        }}>
          <Img src={staticFile(IMG[src].src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
        </div>,
      );
    }
  }
  const enter = r(f, T.pull0, T.pull0 + 24, Easing.linear);
  return (
    <AbsoluteFill style={{ opacity: enter * (1 - exit), filter: `blur(${exit * 8}px)`, transform: `scale(${1 - 0.35 * exit})` }}>
      <div style={{ position: "absolute", inset: 0, perspective: 900, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: 960, top: 540, transformStyle: "preserve-3d", transform: `translateZ(-200px) rotateZ(${-8 + t * 0.12}deg)` }}>{panels}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Words change on the beat, dead centre over the tunnel. */
const TunnelWords: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.w1 - 6 || f > T.wOut + 2) return null;
  const items = [
    { at: T.w1, text: "**Học.**", out: T.w2, size: 120 },
    { at: T.w2, text: "**Tiền.**", out: T.w3, size: 120 },
    { at: T.w3, text: "**Việc.**", out: T.w4, size: 120 },
    { at: T.w4, text: "Tất cả, trong **một app.**", out: T.wOut, size: 80 },
  ];
  const glow = r(f, T.w1 - 6, T.w1 + 6) * (1 - r(f, T.wOut - 8, T.wOut));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 460, top: 340, width: 1000, height: 400, borderRadius: "50%", opacity: glow, background: "radial-gradient(closest-side, rgba(245,247,251,.97), rgba(245,247,251,.85) 55%, rgba(245,247,251,0))" }} />
      {items.map((it) =>
        f >= it.at - 1 && f <= it.out + 1 ? (
          <div key={it.at} style={{ position: "absolute", left: 0, right: 0, top: 540 - it.size * 0.62, display: "flex", justifyContent: "center" }}>
            <KineticText text={it.text} at={it.at} out={it.out} size={it.size} weight={600} stagger={2} style={{ letterSpacing: -2.5 }} />
          </div>
        ) : null,
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── 4 · 12:30 telegram ─────────────────────────
// the "logged" chip becomes the streak, the streak becomes the budget bar
const CHIP = { x: 1270, y: 610, w: 440, h: 68 };
const BAR1 = { x: 337, y: 642, w: 1246, h: 15 }; // budget bar on the finance card
const BAR2 = { x: 610, y: 677, w: 700, h: 26 }; // GPA bar

const Telegram: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.phoneIn || f > T.streak1 + 6) return null;
  const e = r(f, T.phoneIn, T.phoneSet);
  const v = r(f, T.reveal0, T.reveal1, EIO);
  const x = r(f, T.streak0 - 4, T.streak1 + 6, EI);
  const ring = r(f, T.ticks[0], T.ticks[2] + 4);
  return (
    <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 45%" }}>
      <Phone img="telegram" h={880} x={mix(1950, 757, e) - 1500 * x} y={215 - 40 * v}
        style={{ transform: `rotateY(${mix(-40, -16, e)}deg) rotateX(8deg) rotateZ(2deg)`, filter: `blur(${x * 6}px)` }}>
        <div style={{ position: "absolute", left: "2%", top: "61.5%", width: "79%", height: "9.6%", borderRadius: 18, boxShadow: `0 0 0 4px rgba(34,197,94,${0.7 * ring}), 0 0 40px 8px rgba(34,197,94,${0.35 * ring})` }} />
      </Phone>
    </AbsoluteFill>
  );
};

const ChipStreak: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.chip - 2 || f >= T.streak1) return null;
  const a = r(f, T.chip, T.chip + 10);
  const m = r(f, T.streak0, T.streak1, EIO);
  const textA = 1 - r(f, T.streak0, T.streak0 + 6, Easing.linear);
  const h = mix(CHIP.h, BAR1.h, m);
  return (
    <div style={{
      position: "absolute", left: mix(CHIP.x + (1 - a) * 40, BAR1.x, m), top: mix(CHIP.y, BAR1.y, m), width: mix(CHIP.w, BAR1.w, m), height: h,
      borderRadius: h / 2, background: "#fff", opacity: a, overflow: "hidden", boxShadow: `0 20px 40px -18px rgba(14,21,37,${0.3 * (1 - m)})`,
      filter: `blur(${(1 - a) * 8 + Math.sin(Math.PI * m) * 3}px)`,
    }}>
      <div style={{ position: "absolute", inset: 0, opacity: m, background: "linear-gradient(90deg, #8B5CF6, #2F6BFF 60%, #22C55E)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 30, color: C.green, opacity: textA, whiteSpace: "nowrap" }}>
        ✓ Đã ghi nhận các giao dịch
      </div>
    </div>
  );
};

// ───────────────────────── 5 · finance → 6 · GPA ─────────────────────────
const FIN_CARD: Box = [0.093, 0.33, 0.524, 0.46];
const BUDGET = 0.456; // the card's real "Ăn uống" ratio
const GPA_FRAC = 3.34 / 4;
const fillOf = (f: number) =>
  f < T.count0 ? BUDGET * r(f, T.fill0, T.fill1) : mix(BUDGET, GPA_FRAC, r(f, T.count0, T.count1, Easing.bezier(0.3, 0, 0.2, 1)));
const exit6 = (f: number) => r(f, T.flip0, T.flip1 + 6, EI); // GPA shot leaving to the left

const Finance: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.streak0 || f > T.toGpa1 + 6) return null;
  const inn = r(f, T.streak0 - 4, T.cardOpen1 + 4);
  const out = r(f, T.toGpa0, T.toGpa1 + 6, EI);
  const open = r(f, T.cardOpen0, T.cardOpen1) * (1 - r(f, T.toGpa0, T.toGpa0 + 12, EIO));
  const H = shotH("finance", FIN_CARD, 1320);
  const split = 0.78 * H; // the bar line inside the card
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 45%" }}>
        <Shot img="finance" box={[0.07, 0.04, 0.985, 0.99]} w={1500} x={210 + 900 * (1 - inn) - 1100 * out} y={230}
          style={{ transform: "rotateX(20deg) translateZ(-500px)", filter: "blur(5px)", opacity: 0.8 }} />
      </div>
      {open > 0.001 ? (
        <Shot img="finance" box={FIN_CARD} w={1320} x={300} y={470} radius={26}
          style={{ clipPath: `inset(${split * (1 - open)}px 0px ${(H - split) * (1 - open)}px 0px round 26px)` }} />
      ) : null}
    </AbsoluteFill>
  );
};

/** One bar from 14s to 18s: the budget bar slides into place as the GPA bar and keeps filling — it never goes backwards. */
const Bar: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.streak1 || f > T.flip1 + 8) return null;
  const m = r(f, T.toGpa0, T.toGpa1, EIO);
  const out = exit6(f);
  const x = mix(BAR1.x, BAR2.x, m) - 1300 * out, y = mix(BAR1.y, BAR2.y, m), w = mix(BAR1.w, BAR2.w, m), h = mix(BAR1.h + 1, BAR2.h, m);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: h / 2, background: m < 0.5 ? "#EEF1F6" : "#E3E8F2", overflow: "hidden", filter: `blur(${out * 6}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fillOf(f) * 100}%`, borderRadius: h / 2, background: "linear-gradient(90deg, #22C55E, #14B8A6)" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, opacity: m, background: "linear-gradient(90deg, #8B5CF6, #2F6BFF, #14B8A6)" }} />
      </div>
    </div>
  );
};

const CONFETTI = (() => {
  let s = 7;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const cols = [C.blue, C.green, C.purple, C.teal, C.orange];
  const out: { dx: number; dy: number; rot: number; spin: number; sc: number; col: string }[] = [];
  while (out.length < 44) {
    const a = rnd() * Math.PI * 2, d = 900 * (0.35 + rnd() * 0.65);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.7;
    const rot = rnd() * 360, spin = (rnd() - 0.5) * 720, sc = 0.7 + rnd();
    if (Math.abs(dx) < 560 && Math.abs(dy) < 260) continue; // keep the number clear
    out.push({ dx, dy, rot, spin, sc, col: cols[out.length % 5] });
  }
  return out;
})();

const Gpa: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.toGpa0 || f > T.flip1 + 8) return null;
  const inn = r(f, T.toGpa0, T.toGpa1 + 6);
  const out = exit6(f);
  const n = r(f, T.toGpa0 + 6, T.count0 + 4);
  const cap = r(f, T.count0 + 4, T.count0 + 16);
  const boom = r(f, T.tick, T.tick + 26);
  const conf = (1 - r(f, T.tick + 16, T.tick + 34, Easing.linear)) * (f >= T.tick ? 1 : 0);
  const textStyle: React.CSSProperties = { transform: `translateX(${-1300 * out}px)`, filter: `blur(${out * 8}px)` };
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 45%" }}>
        <Shot img="gpa" box={[0.07, 0.04, 0.98, 0.97]} w={1500} x={210 + 900 * (1 - inn) - 1100 * out} y={250}
          style={{ transform: "rotateX(18deg) translateZ(-650px)", filter: "blur(7px)", opacity: 0.6 }} />
      </div>
      {conf > 0
        ? CONFETTI.map((c, i) => (
            <div key={i} style={{
              position: "absolute", left: 960 + c.dx * boom - 11, top: 560 + c.dy * boom + 140 * Math.pow(r(f, T.tick, T.tick + 34, Easing.linear), 2) - 6, width: 22, height: 12, borderRadius: 3,
              background: c.col, opacity: conf * (0.55 + (i % 3) * 0.15), transform: `rotate(${c.rot + c.spin * boom}deg) scale(${c.sc})`,
            }} />
          ))
        : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", lineHeight: 1, opacity: n, ...textStyle, filter: `blur(${(1 - n) * 12 + out * 8}px)` }}>
        <span style={{ ...gradientText, fontWeight: 700, fontSize: 300, letterSpacing: -12 }}>{(fillOf(f) * 4).toFixed(2)}</span>
        <span style={{ fontWeight: 600, fontSize: 110, color: "#B6BDCB", letterSpacing: -3 }}> /4</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 745, textAlign: "center", fontWeight: 500, fontSize: 32, color: C.muted, opacity: cap, ...textStyle, filter: `blur(${(1 - cap) * 8 + out * 8}px)` }}>
        GPA tích lũy · Giỏi · Quy chế ĐHQGHN
      </div>
    </AbsoluteFill>
  );
};

/** The tick turns edge-on and comes back round as the "Make a Roadmap by AI" button. */
const TICK = { x: 1440, y: 690, d: 140 };
const BTN = { x: 1128, y: 283, w: 176, h: 42 };
const Flip: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.tick || f > T.flip1 + 6) return null;
  const pop = r(f, T.tick, T.tick + 10);
  const a = r(f, T.flip0, T.flipMid, Easing.bezier(0.5, 0, 0.9, 0.5));
  const b = r(f, T.flipMid, T.flip1, EO);
  const mid = { x: (TICK.x + BTN.x) / 2, y: (TICK.y + BTN.y) / 2 };
  const fade = 1 - r(f, T.flip1, T.flip1 + 6, Easing.linear);
  if (f < T.flipMid) {
    const x = mix(TICK.x, mid.x, a), y = mix(TICK.y, mid.y, a), d = TICK.d * mix(1, 0.7, a);
    return (
      <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: "50%", background: "#fff", boxShadow: "0 20px 50px -14px rgba(34,197,94,.55)", display: "flex", alignItems: "center", justifyContent: "center", opacity: pop, transform: `perspective(800px) rotateY(${90 * a}deg) scale(${mix(0.6, 1, pop)})` }}>
        <svg width={d / 2} height={d / 2} viewBox="0 0 24 24">
          <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={C.green} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - r(f, T.tick + 2, T.tick + 12))} />
        </svg>
      </div>
    );
  }
  const x = mix(mid.x, BTN.x, b), y = mix(mid.y, BTN.y, b);
  return (
    <div style={{ position: "absolute", left: x - BTN.w / 2, top: y - BTN.h / 2, width: BTN.w, height: BTN.h, borderRadius: 12, background: "linear-gradient(90deg, #5B7CFA, #6A8BFF)", color: "#fff", fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, whiteSpace: "nowrap", opacity: fade, boxShadow: "0 0 0 5px rgba(139,92,246,.45), 0 0 50px 12px rgba(139,92,246,.4)", transform: `perspective(800px) rotateY(${-90 * (1 - b)}deg)` }}>
      ✦ Make a Roadmap by AI
    </div>
  );
};

// ───────────────────────── 7 · 20:00 AI ─────────────────────────
const CAREER: Box = [0.07, 0.03, 0.985, 0.76];
const CAREER_CARDS: Box[] = [
  [212 / 2800, 535 / 1596, 1036 / 2800, 0.76], [1063 / 2800, 535 / 1596, 1888 / 2800, 0.76], [1914 / 2800, 535 / 1596, 2739 / 2800, 0.76],
];
const rel = (b: Box): React.CSSProperties => ({
  left: `${((b[0] - CAREER[0]) / (CAREER[2] - CAREER[0])) * 100}%`, top: `${((b[1] - CAREER[1]) / (CAREER[3] - CAREER[1])) * 100}%`,
  width: `${((b[2] - b[0]) / (CAREER[2] - CAREER[0])) * 100}%`, height: `${((b[3] - b[1]) / (CAREER[3] - CAREER[1])) * 100}%`,
});

const Career: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.panelIn || f > T.out7 + 30) return null;
  const inn = r(f, T.panelIn, T.panelIn + 26);
  const out = r(f, T.out7, T.out7 + 28, EI);
  const glow = r(f, T.flip1 - 2, T.flip1 + 6) * (1 + 0.6 * Math.sin(Math.PI * clamp01((f - T.aiClick) / 12)));
  const cx = interpolate(f, [T.flip1 - 6, T.aiClick - 2, T.aiClick + 14, T.aiClick + 34], [112, 81, 81, 118], { easing: EIO, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const cy = interpolate(f, [T.flip1 - 6, T.aiClick - 2, T.aiClick + 14, T.aiClick + 34], [40, 5.8, 5.8, 70], { easing: EIO, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const press = 1 - 0.14 * Math.sin(Math.PI * clamp01((f - T.aiClick) / 8));
  const w = 1300;
  const pe = r(f, T.phone7, T.phone7 + 26);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 45%" }}>
        <Shot img="career" box={CAREER} w={w} x={110 + 1000 * (1 - inn) - 1700 * out} y={250} style={{ transform: "rotateY(14deg) rotateX(6deg)", filter: `blur(${out * 6}px)` }}>
          {CAREER_CARDS.map((b, i) => {
            const c = r(f, T.cards + i * 6, T.cards + i * 6 + 14);
            return (
              <React.Fragment key={i}>
                <div style={{ position: "absolute", ...rel([b[0] - 0.002, b[1] - 0.004, b[2] + 0.002, CAREER[3]]), background: "rgb(249,250,252)" }} />
                {c > 0 ? (
                  <div style={{ position: "absolute", ...rel(b), transform: `translateY(${-60 * (1 - c)}px)`, opacity: c, filter: `blur(${(1 - c) * 6}px)` }}>
                    <Shot img="career" box={b} w={(w * (b[2] - b[0])) / (CAREER[2] - CAREER[0])} radius={16} shadow={false} style={{ boxShadow: "0 20px 40px -20px rgba(47,107,255,.35)", borderRadius: 16 }} />
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
          <div style={{ position: "absolute", left: "73.2%", top: "2.6%", width: "14.6%", height: "6%", borderRadius: 14, opacity: clamp01(glow), boxShadow: `0 0 0 5px rgba(139,92,246,${0.45 * glow}), 0 0 50px 12px rgba(139,92,246,${0.4 * glow})` }} />
          {f >= T.flip1 - 6 && f <= T.aiClick + 34 ? (
            <div style={{ position: "absolute", left: `${cx}%`, top: `${cy}%`, transform: `translate(${-TIP.x}px, ${-TIP.y}px) scale(${press}) rotate(-8deg)`, transformOrigin: `${TIP.x}px ${TIP.y}px` }}>
              <CursorSvg />
            </div>
          ) : null}
        </Shot>
        {pe > 0 ? (
          <Phone img="companion" h={820} x={1400 + 700 * (1 - pe) - 1700 * out} y={250} style={{ transform: "rotateY(-14deg) rotateZ(3deg)", filter: `blur(${out * 6}px)` }} />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 8 · 22:00 journal ─────────────────────────
const STICKY: Box = [0.13, 0.565, 0.322, 0.96];
const STICKY_AT = { x: 1330, y: 470, w: 400, rot: -7 };
const BUBBLE_AT = { x: 1452, y: 400, w: 300, h: 70, rot: 3 }; // the companion's last chat bubble
const TILE_POS = [[690, 330], [860, 300], [1000, 300], [1150, 330]];
const TILE_Q = [2, 0, 1, 3];
const TILE_ROT = [-10, -3, 4, 11];

/** Chat bubble → sticky note → first logo tile: one object carried across three shots. */
const Note: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.note0 || f > T.toTile + 2) return null;
  const a = r(f, T.note0, T.note1, EIO);
  const b = r(f, T.out8, T.toTile, EIO);
  const sh = shotH("sticky", STICKY, STICKY_AT.w);
  const x = mix(mix(BUBBLE_AT.x, STICKY_AT.x, a), TILE_POS[0][0], b);
  const y = mix(mix(BUBBLE_AT.y, STICKY_AT.y, a), TILE_POS[0][1], b);
  const w = mix(mix(BUBBLE_AT.w, STICKY_AT.w, a), 150, b);
  const h = mix(mix(BUBBLE_AT.h, sh, a), 150, b);
  const rot = mix(mix(BUBBLE_AT.rot, STICKY_AT.rot, a), TILE_ROT[0], b);
  const showNote = r(f, T.note1 - 8, T.note1, Easing.linear) * (1 - r(f, T.out8 + 4, T.out8 + 12, Easing.linear));
  const showTile = r(f, T.toTile - 10, T.toTile - 2, Easing.linear);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, borderRadius: mix(mix(22, 18, a), 39, b), background: "#FDF3C4", boxShadow: "0 30px 60px -24px rgba(14,21,37,.35)", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: showNote }}>
        <Shot img="sticky" box={STICKY} w={STICKY_AT.w} radius={18} shadow={false} style={{ transformOrigin: "0 0", transform: `scale(${w / STICKY_AT.w}, ${h / sh})` }} />
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: showTile }}>
        <Tile q={TILE_Q[0]} size={150} style={{ transformOrigin: "0 0", transform: `scale(${w / 150})` }} />
      </div>
    </div>
  );
};

const JOURNAL: Box = [0.19, 0.07, 0.87, 0.995];
const Journal: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.panel8 || f > T.out8 + 26) return null;
  const inn = r(f, T.panel8, T.panel8 + 26);
  const out = r(f, T.out8, T.out8 + 24, EI);
  const draw = r(f, T.chart0, T.chart1, EIO);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 45%" }}>
        <Shot img="journal" box={JOURNAL} w={1200} x={330 + 1000 * (1 - inn) - 1700 * out} y={280} style={{ transform: "rotateX(14deg) rotateY(8deg)", filter: `blur(${out * 6}px)` }}>
          <div style={{ position: "absolute", left: `${mix(2, 97.5, draw)}%`, right: "2.5%", top: "85.5%", bottom: 0, background: "#fff" }} />
        </Shot>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", gap: 18 }}>
        {["Web", "Điện thoại", "Windows"].map((t, i) => {
          const c = r(f, T.chips8[i], T.chips8[i] + 10) * (1 - r(f, T.out8, T.out8 + 8, Easing.linear));
          return (
            <div key={t} style={{ padding: "16px 26px", borderRadius: 18, background: "#fff", fontWeight: 500, fontSize: 26, color: C.muted, boxShadow: "0 20px 40px -18px rgba(14,21,37,.25)", display: "flex", gap: 12, alignItems: "center", opacity: c, filter: `blur(${(1 - c) * 6}px)`, transform: `translateY(${(1 - c) * 16}px)` }}>
              <i style={{ width: 14, height: 14, borderRadius: 7, background: C.green, display: "block" }} />
              {t}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 9 · payoff → 10 · end card ─────────────────────────
const MARK = { x: 518, y: 330, size: 210 }; // final logo position on the end card
const markTile = (q: number) => {
  const k = MARK.size / 765;
  return { x: MARK.x + (TILE_XY[q][0] - 130) * k, y: MARK.y + (TILE_XY[q][1] - 130) * k, size: 335 * k };
};
const TRAIL = [C.purple, C.blue, C.green, C.teal];

const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.words[0] - 4 || f > T.gather1 + 8) return null;
  const g = r(f, T.gather0, T.gather1, EIO);
  const words = ["Lên lịch.", "Quản tiền.", "Làm xong.", "**Về đích.**"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 20 }}>
        {words.map((w, i) => (
          <KineticText key={w} text={w} at={T.words[i]} out={T.gather0 + 8} size={74} weight={600} stagger={2} style={{ letterSpacing: -2.5 }} />
        ))}
      </div>
      {[1, 2, 3].map((i) => {
        const fly = r(f, T.words[i] - 10, T.words[i] + 6);
        if (fly <= 0) return null;
        const sx = 1950 + i * 60, sy = TILE_POS[i][1] + 160;
        const x0 = mix(sx, TILE_POS[i][0], fly), y0 = mix(sy, TILE_POS[i][1], fly);
        const tl = markTile(TILE_Q[i]);
        const x = mix(x0, tl.x, g), y = mix(y0, tl.y, g), size = mix(150, tl.size, g), rot = mix(TILE_ROT[i], 0, g) + (1 - fly) * 20;
        const speed = (1 - fly) * 1;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x + size * 0.5, top: y + size * 0.5 - 3, width: 420 * speed, height: 6, borderRadius: 3, background: `linear-gradient(90deg, ${TRAIL[i]}, transparent)`, filter: "blur(3px)", opacity: 0.8 * speed, transformOrigin: "0 50%", transform: `rotate(${Math.atan2(sy - TILE_POS[i][1], sx - TILE_POS[i][0])}rad)` }} />
            <Tile q={TILE_Q[i]} size={size} style={{ left: x, top: y, transform: `rotate(${rot}deg)`, boxShadow: `0 24px 50px -18px rgba(47,107,255,${0.5 * (1 - g)})` }} />
          </React.Fragment>
        );
      })}
      {f >= T.toTile ? (() => {
        const tl = markTile(TILE_Q[0]);
        return <Tile q={TILE_Q[0]} size={mix(150, tl.size, g)} style={{ left: mix(TILE_POS[0][0], tl.x, g), top: mix(TILE_POS[0][1], tl.y, g), transform: `rotate(${mix(TILE_ROT[0], 0, g)}deg)`, boxShadow: `0 24px 50px -18px rgba(47,107,255,${0.5 * (1 - g)})` }} />;
      })() : null}
    </AbsoluteFill>
  );
};

const URL_TEXT = "smartlife.app";
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  if (f < T.gather1 - 2) return null;
  const mark = r(f, T.gather1 - 2, T.gather1 + 8, Easing.linear);
  const glint = r(f, T.glint, T.glint + 30, EIO);
  const pill = r(f, T.pill, T.pill + 14);
  const chars = Math.max(0, Math.min(URL_TEXT.length, Math.floor((f - T.type) / 2)));
  const typing = f >= T.type && chars < URL_TEXT.length;
  const caret = typing || Math.floor((f - T.type) / 15) % 2 === 0;
  const push = 1 + 0.015 * r(f, T.gather1, T.end, Easing.linear);
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <div style={{ position: "absolute", left: MARK.x, top: MARK.y, opacity: mark, boxShadow: `0 30px 60px -24px rgba(47,107,255,${0.45 * mark})`, borderRadius: "24%" }}>
        <Logo size={MARK.size} />
      </div>
      <div style={{ position: "absolute", left: MARK.x + MARK.size + 34, top: MARK.y + MARK.size / 2 - 80 }}>
        <KineticText text="SmartLife" at={T.word} size={130} weight={700} style={{ letterSpacing: -5 }} />
        <div style={{ position: "absolute", left: 0, top: 0, fontSize: 130, fontWeight: 700, letterSpacing: -5, lineHeight: 1.14, paddingBottom: "0.08em", whiteSpace: "nowrap",
          backgroundImage: "linear-gradient(100deg, transparent 42%, rgba(255,255,255,.85) 50%, transparent 58%)", backgroundSize: "300% 100%", backgroundPosition: `${mix(100, 0, glint)}% 0`,
          WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", opacity: glint > 0 && glint < 1 ? 1 : 0 }}>
          SmartLife
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 636, display: "flex", justifyContent: "center" }}>
        <KineticText text="Dùng thử **miễn phí**" at={T.cta} size={36} weight={500} color={C.muted} stagger={3} />
      </div>
      <div style={{ position: "absolute", left: 710, top: 712, width: 500, height: 76, borderRadius: 38, background: "#fff", boxShadow: "0 20px 50px -20px rgba(47,107,255,.45)", display: "flex", alignItems: "center", padding: "0 30px", gap: 16, fontWeight: 500, fontSize: 32, color: C.ink, opacity: pill, transform: `translateY(${(1 - pill) * 24}px)`, filter: `blur(${(1 - pill) * 6}px)` }}>
        <svg width={28} height={28} viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#8a93a6" strokeWidth={2.2} /><path d="M15.5 15.5L20 20" stroke="#8a93a6" strokeWidth={2.2} strokeLinecap="round" /></svg>
        <span>{URL_TEXT.slice(0, chars)}</span>
        <span style={{ width: 3, height: 38, background: C.blue, borderRadius: 2, marginLeft: -12, opacity: f >= T.type && caret ? 1 : 0 }} />
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── sound ─────────────────────────
const GAIN = 1.8; // master level: lands the mix near -15 LUFS like the reference
type FxName = "whoosh" | "whip" | "pop" | "click" | "tick" | "riser" | "impact" | "ding" | "sparkle";
const FX_LEN: Record<FxName, number> = { whoosh: 24, whip: 14, pop: 8, click: 4, tick: 4, riser: 70, impact: 62, ding: 44, sparkle: 42 };
const Fx: React.FC<{ at: number; name: FxName; vol?: number; rate?: number }> = ({ at, name, vol = 0.5, rate = 1 }) => (
  <Sequence from={Math.round(at)} durationInFrames={Math.ceil(FX_LEN[name] / rate) + 2} layout="none" name={`sfx:${name}`}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol * GAIN} playbackRate={rate} />
  </Sequence>
);

const CUES: { at: number; name: FxName; vol?: number; rate?: number }[] = [
  { at: 0, name: "whoosh", vol: 0.18, rate: 0.8 },
  { at: T.line1 + 2, name: "pop", vol: 0.14 }, { at: T.line2 + 2, name: "pop", vol: 0.14, rate: 1.1 }, { at: T.logoIn, name: "pop", vol: 0.25, rate: 1.25 },
  { at: T.cursorIn + 6, name: "whoosh", vol: 0.12, rate: 1.3 },
  { at: T.click, name: "click", vol: 0.42 }, { at: T.zoom0 - 6, name: "whip", vol: 0.35 },
  { at: T.grab, name: "tick", vol: 0.4 }, { at: T.grab + 10, name: "whoosh", vol: 0.1, rate: 1.4 }, { at: T.drop, name: "pop", vol: 0.4 }, { at: T.drop + 1, name: "ding", vol: 0.12 },
  { at: T.pull0 - 4, name: "whoosh", vol: 0.3, rate: 0.85 },
  { at: T.w1, name: "tick", vol: 0.35, rate: 0.9 }, { at: T.w2, name: "tick", vol: 0.35, rate: 1.05 }, { at: T.w3, name: "tick", vol: 0.35, rate: 1.2 }, { at: T.w4, name: "pop", vol: 0.3 },
  { at: T.phoneIn - 4, name: "whoosh", vol: 0.25 },
  ...T.ticks.map((at, i) => ({ at, name: "tick" as FxName, vol: 0.45, rate: 1 + i * 0.15 })),
  { at: T.chip, name: "pop", vol: 0.3, rate: 1.2 },
  { at: T.streak0 - 2, name: "whip", vol: 0.3 },
  { at: T.cardOpen0, name: "pop", vol: 0.3, rate: 0.9 },
  { at: T.toGpa0 - 2, name: "whoosh", vol: 0.2, rate: 1.2 },
  ...Array.from({ length: 10 }, (_, i) => ({ at: T.count0 + i * 3, name: "tick" as FxName, vol: 0.18 + i * 0.02, rate: 0.9 + i * 0.05 })),
  { at: T.tick, name: "ding", vol: 0.35 }, { at: T.tick, name: "sparkle", vol: 0.35 }, { at: T.tick, name: "pop", vol: 0.4, rate: 0.8 },
  { at: T.flip0 + 2, name: "whip", vol: 0.25, rate: 1.1 },
  { at: T.aiClick, name: "click", vol: 0.42 }, { at: T.cards, name: "sparkle", vol: 0.25 },
  ...[0, 1, 2].map((i) => ({ at: T.cards + i * 6 + 4, name: "pop" as FxName, vol: 0.22, rate: 1 + i * 0.12 })),
  { at: T.phone7 - 4, name: "whoosh", vol: 0.2 },
  { at: T.out7 - 2, name: "whoosh", vol: 0.25, rate: 0.9 }, { at: T.note1, name: "tick", vol: 0.35, rate: 0.8 },
  ...T.chips8.map((at, i) => ({ at, name: "pop" as FxName, vol: 0.2, rate: 1.1 + i * 0.1 })),
  { at: T.words[3] + 3 - 70, name: "riser", vol: 0.4 },
  ...T.words.map((at, i) => ({ at, name: "pop" as FxName, vol: 0.28, rate: 0.9 + i * 0.12 })),
  ...[1, 2, 3].map((i) => ({ at: T.words[i] - 8, name: "whoosh" as FxName, vol: 0.1, rate: 1.5 })),
  { at: T.gather1 - 2, name: "impact", vol: 0.42 },
  { at: T.glint, name: "sparkle", vol: 0.22 },
  ...Array.from({ length: 7 }, (_, i) => ({ at: T.type + i * 4, name: "tick" as FxName, vol: 0.07, rate: 1.3 + (i % 3) * 0.1 })),
];

const Music: React.FC = () => (
  <Audio
    src={staticFile("sfx/placeholder-bgm.wav")}
    volume={(fr) =>
      GAIN * 0.42 * interpolate(fr, [0, 4], [0, 1], { extrapolateRight: "clamp" }) * interpolate(fr, [840, 876], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    }
  />
);

// ───────────────────────── composition ─────────────────────────
export const SmartLifeAd30: React.FC = () => (
  <AbsoluteFill style={{ fontFamily, color: C.ink, background: BG, overflow: "hidden" }}>
    <Tunnel />
    <TunnelWords />
    <Day />
    <Hook />
    <Telegram />
    <Finance />
    <ChipStreak />
    <Gpa />
    <Bar />
    <Career />
    <Flip />
    <Journal />
    <Note />
    <Payoff />
    <EndCard />
    <Cursor />
    <Head clock="07:00" text="Cả ngày, gói trong **một màn hình.**" at={T.head2} out={T.pull0} />
    <Head clock="12:30" text="Nhắn một câu, **tự ghi chi tiêu.**" at={T.phoneIn + 14} out={T.streak0 + 2} />
    <Head text="Tiền vào, tiền ra, **rõ ràng.**" at={T.cardOpen0 - 2} out={T.toGpa0 + 2} />
    <Head clock="17:30" text="Điểm số tự tính, **đúng quy chế.**" at={T.toGpa1 - 6} out={T.flip0 + 2} />
    <Head clock="20:00" text="AI hiểu **dữ liệu của chính bạn.**" at={T.panelIn + 8} out={T.out7 + 2} />
    <Head clock="22:00" text="Ghi lại một ngày. **Đồng bộ mọi nơi.**" at={T.panel8 + 10} out={T.out8 + 4} />
    <Music />
    {CUES.map((c, i) => (
      <Fx key={i} {...c} />
    ))}
  </AbsoluteFill>
);
