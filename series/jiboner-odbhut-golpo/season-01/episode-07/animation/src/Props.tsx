import React from "react";
import { progress } from "./Visuals";

const ink = "#22252f";
export const Cow = ({ x, y, w, blink = 0, body = false }: { x: number; y: number; w: number; blink?: number; body?: boolean }) => (
  <svg viewBox="0 0 400 380" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <g stroke={ink} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round">
      {body && <path d="M128 200 Q96 420 130 900 L900 900 L900 190 Q560 150 300 120Z" fill="#f8ecd4" />}
      {body && <path d="M330 300 Q420 250 470 350 Q480 470 380 470 Q300 420 330 300Z" fill="#a9683c" />}
      <path d="M118 92 Q84 60 92 18 Q122 34 150 70Z" fill="#efe0bd" />
      <path d="M282 92 Q316 60 308 18 Q278 34 250 70Z" fill="#efe0bd" />
      <path d="M112 122 Q50 88 14 124 Q34 176 108 168Z" fill="#8d5430" />
      <path d="M288 122 Q350 88 386 124 Q366 176 292 168Z" fill="#8d5430" />
      <path d="M200 58 Q290 56 298 140 Q300 210 276 262 L124 262 Q100 210 102 140 Q110 56 200 58Z" fill="#f8ecd4" />
      <path d="M204 60 Q290 60 296 140 Q298 182 290 208 Q232 200 226 144 Q224 92 204 60Z" fill="#a9683c" />
      <path d="M200 226 Q304 222 308 292 Q304 356 200 358 Q96 356 92 292 Q96 222 200 226Z" fill="#eba58d" />
      <path d="M150 326 Q200 350 250 326" fill="none" />
    </g>
    <ellipse cx="156" cy="284" rx="13" ry="18" fill="#7b3f39" />
    <ellipse cx="244" cy="284" rx="13" ry="18" fill="#7b3f39" />
    {[150, 252].map((cx) => (
      <g key={cx}>
        <ellipse cx={cx} cy="162" rx="21" ry={26 * (1 - blink) + 2} fill={ink} />
        {blink < 0.5 && <circle cx={cx + 7} cy="152" r="7" fill="#fff" />}
      </g>
    ))}
  </svg>
);

export const PhoneFrame = ({ x, y, w, children, tilt = 0 }: { x: number; y: number; w: number; children: React.ReactNode; tilt?: number }) => (
  <div style={{ position: "absolute", boxSizing: "border-box", left: x, top: y, width: w, height: w * 1.72, borderRadius: w * 0.09, background: "#1b2230", padding: w * 0.032, transform: `rotate(${tilt}deg)`, boxShadow: "0 26px 50px #0b1626aa, inset 0 0 0 4px #49556a" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: w * 0.065, overflow: "hidden", position: "relative", background: "#eef3f6" }}>{children}</div>
  </div>
);

export type ChatLine = { at: number; name: string; text: string; tone?: "blame" | "truth" };
// The same group chat shows the blame and, later, the admission.
export const GroupChat = ({ t, lines, top = 250, typing }: { t: number; lines: ChatLine[]; top?: number; typing?: string }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, borderRadius: 34, overflow: "hidden", background: "#e9eef0", boxShadow: "0 24px 50px #0b1626aa", border: "6px solid #1b2230" }}>
    <div style={{ background: "#1f4e63", color: "#fff", padding: "20px 30px", fontSize: 40, fontWeight: 800 }}>
      টিম গ্রুপ <span style={{ fontSize: 27, fontWeight: 500, opacity: 0.85 }}>• ১৪ জন</span>
    </div>
    <div style={{ padding: "22px 26px", display: "flex", flexDirection: "column", gap: 16, minHeight: 470 }}>
      {lines.filter((l) => t >= l.at).map((l, i) => {
        const a = progress(t, l.at, l.at + 0.2);
        return (
          <div key={i} style={{ opacity: a, transform: `translateY(${(1 - a) * 24}px)`, background: l.tone === "truth" ? "#d5f3cf" : "#fff", borderLeft: `10px solid ${l.tone === "truth" ? "#3d9a4b" : "#c8553d"}`, borderRadius: 16, padding: "14px 22px", color: "#1b2838" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: l.tone === "truth" ? "#2a7a38" : "#8a4a3a" }}>{l.name}</div>
            <div style={{ fontSize: 41, fontWeight: 700, lineHeight: 1.35 }}>{l.text}</div>
          </div>
        );
      })}
    </div>
    {typing !== undefined && (
      <div style={{ background: "#fff", margin: "0 22px 22px", borderRadius: 30, padding: "16px 26px", fontSize: 36, fontWeight: 600, color: "#1b2838", minHeight: 56 }}>
        {typing}
        <span style={{ opacity: Math.floor(t * 3) % 2 }}>|</span>
      </div>
    )}
  </div>
);

export const Clock = ({ minutes, x = 240, y = 400, w = 600 }: { minutes: number; x?: number; y?: number; w?: number }) => (
  <svg viewBox="-110 -110 220 220" width={w} style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 20px 22px #0b162688)" }}>
    <circle r="102" fill="#5b3b26" stroke={ink} strokeWidth="4" />
    <circle r="88" fill="#f8efdc" stroke={ink} strokeWidth="3" />
    {Array.from({ length: 12 }, (_, i) => (
      <line key={i} y1="-80" y2={i % 3 ? -72 : -66} stroke={ink} strokeWidth={i % 3 ? 3 : 6} transform={`rotate(${i * 30})`} />
    ))}
    <line y1="10" y2="-46" stroke={ink} strokeWidth="9" strokeLinecap="round" transform={`rotate(${minutes / 2})`} />
    <line y1="14" y2="-72" stroke={ink} strokeWidth="6" strokeLinecap="round" transform={`rotate(${minutes * 6})`} />
    <circle r="7" fill="#c8553d" stroke={ink} strokeWidth="2" />
  </svg>
);

// Back views, so the three visitors stay anonymous.
export const RopeMan = ({ x, y, w, shirt, sway, cap }: { x: number; y: number; w: number; shirt: string; sway: number; cap?: boolean }) => (
  <svg viewBox="0 0 300 620" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: `rotate(${sway * 0.6}deg)`, transformOrigin: "50% 100%" }}>
    <g stroke={ink} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M92 356 L84 596 L142 600 L150 400 L158 600 L216 596 L208 356Z" fill="#4c5a6b" />
      <path d="M86 150 Q150 122 214 150 L238 264 L212 372 L88 372 L62 264Z" fill={shirt} />
      <path d="M76 168 Q42 232 52 306 L82 302 L96 214Z" fill={shirt} />
      <path d="M224 168 Q262 226 250 296 L222 296 L206 214Z" fill={shirt} />
      <circle cx="66" cy="316" r="17" fill="#d79a62" />
      <circle cx="238" cy="308" r="17" fill="#d79a62" />
      <path d="M132 106 L132 142 Q150 152 168 142 L168 106Z" fill="#d79a62" />
      <ellipse cx="150" cy="74" rx="46" ry="52" fill="#d79a62" />
      {cap ? <path d="M102 66 Q104 18 150 18 Q196 18 198 66Z" fill="#f5efe0" /> : <path d="M102 88 Q94 16 150 16 Q206 16 198 88 Q150 108 102 88Z" fill="#23222a" />}
    </g>
    <g fill="none" strokeLinecap="round">
      <path d={`M238 308 Q${262 + sway * 3} 400 ${240 + sway * 5} 452`} stroke={ink} strokeWidth="18" />
      <path d={`M238 308 Q${262 + sway * 3} 400 ${240 + sway * 5} 452`} stroke="#d8b06a" strokeWidth="10" />
      <ellipse cx={240 + sway * 5} cy="494" rx="34" ry="44" stroke={ink} strokeWidth="18" />
      <ellipse cx={240 + sway * 5} cy="494" rx="34" ry="44" stroke="#d8b06a" strokeWidth="10" strokeDasharray="15 4" />
    </g>
  </svg>
);

export const Mug = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <svg viewBox="0 0 240 230" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
      <path d="M64 70 Q8 62 16 120 Q22 168 74 160" fill="none" strokeWidth="26" />
      <path d="M64 70 Q8 62 16 120 Q22 168 74 160" fill="none" stroke="#efe4d6" strokeWidth="13" />
      <path d="M58 26 L74 206 Q138 226 202 206 L218 26Z" fill="#f7efe4" />
      <ellipse cx="138" cy="28" rx="80" ry="17" fill="#dccdbb" />
    </g>
    <path d="M176 58 L166 200 Q186 200 196 196 L208 54Z" fill="#d9c8b4" />
  </svg>
);

export const Spectacles = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <svg viewBox="0 0 420 170" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <g fill="#dcecf366" stroke={ink} strokeWidth="11" strokeLinejoin="round" strokeLinecap="round">
      <rect x="26" y="58" width="150" height="92" rx="22" />
      <rect x="244" y="58" width="150" height="92" rx="22" />
      <path d="M176 88 Q210 66 244 88" fill="none" />
      <path d="M28 76 L70 10 L128 6 M392 76 L350 10 L292 6" fill="none" strokeWidth="9" />
    </g>
    <path d="M54 136 L96 72 M272 136 L314 72" stroke="#ffffffaa" strokeWidth="9" />
  </svg>
);

export const Note = ({ x, y, w, turn = 1, rotate = -6 }: { x: number; y: number; w: number; turn?: number; rotate?: number }) => (
  <svg viewBox="0 0 400 180" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible", transform: `rotate(${rotate}deg) scaleY(${turn})`, filter: "drop-shadow(0 12px 8px #0b162677)" }}>
    <rect x="4" y="4" width="392" height="172" rx="9" fill="#c9dcae" stroke={ink} strokeWidth="6" />
    <rect x="22" y="22" width="356" height="136" rx="6" fill="none" stroke="#5f7f55" strokeWidth="4" />
    <circle cx="200" cy="90" r="46" fill="#aac792" stroke="#5f7f55" strokeWidth="4" />
    <text x="200" y="108" textAnchor="middle" fontSize="50" fontWeight="900" fill="#36543a" fontFamily="Nirmala UI" transform={turn < 0 ? "translate(0 180) scale(1 -1)" : undefined}>১০০</text>
  </svg>
);

export const Car = ({ x, y, w, wheel }: { x: number; y: number; w: number; wheel: number }) => (
  <svg viewBox="0 0 520 190" width={w} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
    <g stroke="#10131c" strokeWidth="6" strokeLinejoin="round">
      <path d="M16 134 Q10 92 70 84 L132 78 Q176 28 252 26 Q336 24 378 76 L464 90 Q506 98 504 138 L496 148 L22 148Z" fill="#2d364c" />
      <path d="M152 76 Q186 42 244 40 L244 78Z M262 40 Q326 42 352 78 L262 78Z" fill="#7d93ad" />
    </g>
    <path d="M30 108 L490 112" stroke="#6b7893" strokeWidth="5" />
    <ellipse cx="490" cy="112" rx="11" ry="9" fill="#fff0b5" />
    {[118, 404].map((c) => (
      <g key={c} transform={`translate(${c} 146) rotate(${wheel})`}>
        <circle r="34" fill="#15171f" />
        <circle r="18" fill="#a9b3c0" />
        <path d="M0 -18 L0 18 M-18 0 L18 0" stroke="#596273" strokeWidth="5" />
      </g>
    ))}
  </svg>
);
