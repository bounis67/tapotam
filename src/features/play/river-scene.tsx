import { useId } from "react";
import { keyLegend, riverRoutes } from "./river-rules";
import styles from "./river.module.css";

const stones = [
  [134, 219],
  [207, 183],
  [281, 215],
  [354, 171],
  [429, 193],
  [503, 153],
  [581, 174],
];
const bends = [
  [0, 0, 0, 0, 0, 0, 0],
  [3, 12, -9, 15, -12, 12, -3],
  [-9, 7, -13, 1, 13, -7, 5],
];
const skies = ["#f1e4c3", "#f7e0d2", "#f8dfa7"];
const banks = ["#b2c7a6", "#b4c6b3", "#c5c6a0"];
const currents = ["#78b5ad", "#84b7b2", "#87b8a6"];

function ReedBed({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M-23 1 Q-26 -21 -34 -33 Q-18 -26 -12 0 M-9 0 Q-10 -25 -5 -41 Q-3 -18 -3 0 M5 1 Q12 -24 27 -32 Q15 -17 13 0 M17 0 Q27 -13 40 -16 Q28 -7 25 0"
        fill="#70936d"
      />
      <g fill="none" stroke="#375e50" strokeWidth="2.2">
        <path d="M-5 1 Q-17 -36 -16 -53 M5 0 Q11 -46 13 -62 M0 1 Q0 -26 2 -41" />
      </g>
      <g fill="#675542">
        <rect x="-18.8" y="-62" width="5.6" height="17" rx="2.8" transform="rotate(-4 -16 -54)" />
        <rect x="11.5" y="-70" width="5.6" height="18" rx="2.8" transform="rotate(7 14 -62)" />
        <rect x="0" y="-48" width="4.8" height="13" rx="2.4" transform="rotate(5 2 -41)" />
      </g>
    </g>
  );
}

function Willow({ x, y, scale, color }: { x: number; y: number; scale: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-5 0 C0 -11 1 -29 -5 -42 L1 -40 Q6 -24 3 -12 Q10 -24 15 -26 Q8 -15 7 0Z" fill="#526f5a" />
      <path
        d="M-42 -12 Q-42 -35 -26 -47 Q-16 -57 0 -57 Q18 -56 28 -43 Q44 -26 41 -11 Q35 -24 29 -28 Q34 -13 30 -5 Q24 -22 18 -25 Q19 -14 15 -9 Q11 -25 6 -29 Q9 -13 3 -4 Q1 -19 -5 -26 Q-7 -15 -10 -10 Q-11 -22 -12 -27 Q-22 -15 -23 -5 Q-26 -18 -22 -28 Q-36 -16 -38 -3 Q-40 -9 -39 -16Z"
        fill={color}
      />
      <path
        d="M-29 -32 Q-24 -44 -14 -48 M11 -47 Q22 -43 26 -32 M-10 -31 Q-7 -40 -3 -42"
        fill="none"
        stroke="#f4e8c1"
        opacity=".38"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </g>
  );
}

export function WaterLily({ variant = 0 }: { variant?: number }) {
  const { petals, shade } = riverRoutes[variant];
  return (
    <g stroke="#335a4c" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M-17 4 C-16 -2 0 -5 12 -1 L5 3 L17 1 C22 5 14 9 2 10 C-10 11 -19 9 -17 4Z" fill="#779b72" />
      <path d="M-11 5 Q-4 3 2 4 M7 7 Q11 5 15 5" fill="none" stroke="#a9bd84" strokeWidth="1" />
      <g transform={variant === 2 ? "scale(1.08 .86)" : undefined}>
        <path
          d="M1 4 Q-10 2 -11 -7 Q-4 -9 1 -2 Q-3 -11 2 -16 Q10 -11 9 -3 Q13 -10 18 -9 Q18 1 7 4Z"
          fill={shade}
        />
        <path
          d="M-1 4 Q-12 3 -16 -3 Q-7 -6 0 -1 Q-7 -8 -4 -13 Q2 -11 5 -4 Q7 -11 13 -12 Q16 -5 9 1 Q15 -2 20 0 Q15 6 6 7Z"
          fill={petals}
        />
        <path d="M-1 2 Q4 -3 9 2 Q5 6 -1 2Z" fill="#e1a743" stroke="#8b713f" strokeWidth=".8" />
      </g>
    </g>
  );
}

function Hippo() {
  return (
    <g stroke="#354447" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-20 -17 Q-37 -29 -40 -18 Q-39 -12 -33 -14" fill="none" />
      <path
        d="M-30 -15 C-30 -31 -19 -38 -4 -33 Q10 -32 14 -19 Q20 -7 11 -4 L-20 -4 Q-31 -5 -30 -15Z"
        fill="#a89abe"
      />
      <path
        d="M-25 -13 Q-29 -3 -23 -1 L-14 -1 Q-10 -2 -12 -6 L-13 -13 M-2 -12 L-3 -3 Q-2 0 3 0 L12 -1 Q17 -3 12 -7"
        fill="#ada0c2"
      />
      <path d="M-23 -2 L-22 -4 M5 -1 L6 -4 M10 -1 L11 -4" fill="none" strokeWidth="1.45" />
      <path
        d="M-9 -29 Q-16 -34 -13 -40 Q-8 -46 -2 -36 Q6 -40 16 -34 Q19 -42 24 -39 Q29 -36 24 -29 Q31 -22 26 -15 Q14 -8 -1 -15 Q-12 -20 -9 -29Z"
        fill="#b9aaca"
      />
      <path
        d="M-10 -37 Q-8 -40 -5 -35 M19 -35 Q21 -38 23 -35"
        fill="none"
        stroke="#db9b9e"
        strokeWidth="2.7"
      />
      <path d="M-6 -17 Q-2 -12 9 -11 L4 -6 L0 -10 L-5 -7 L-9 -15Z" fill="#e88f72" strokeWidth="1.6" />
      <path d="M8 -24 C15 -28 30 -28 34 -21 Q39 -14 31 -10 Q24 -6 9 -10 Q4 -12 5 -17Z" fill="#cebed6" />
      <path d="M17 -10 Q18 -4 21 -5 Q24 -4 24 -9" fill="#fff5dc" strokeWidth="1.5" />
      <path d="M10 -12 Q17 -8 26 -10" fill="none" strokeWidth="1.2" />
      <g fill="#354447" stroke="none">
        <ellipse cx="9" cy="-29" rx="2.1" ry="2.7" />
        <ellipse cx="23" cy="-29" rx="1.7" ry="2.2" />
        <ellipse cx="25" cy="-20" rx="1.7" ry="1.2" />
        <ellipse cx="31" cy="-19" rx="1.3" ry="1" />
      </g>
      <path d="M-1 -23 l3 1" stroke="#e6a8a3" strokeWidth="3" />
      <path d="M-26 -20 q1 -6 6 -8" fill="none" stroke="#c9bfd0" strokeWidth="2" />
    </g>
  );
}

export function RiverScene({
  path,
  position,
  variant,
  playing,
  wrong,
  complete,
}: {
  path: string;
  position: number;
  variant: number;
  playing: boolean;
  wrong: boolean;
  complete: boolean;
}) {
  const uid = useId();
  const points = stones.map(([x, y], i) => [x, y + bends[variant][i]]);
  const [hippoX, hippoY] = complete ? [606, 161] : position > 0 ? points[position - 1] : [60, 237];
  const [sunX, sunY] = [
    [515, 55],
    [251, 48],
    [472, 61],
  ][variant];
  return (
    <svg className={styles.scene} viewBox="0 0 720 324" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={uid + "sky"} x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor={skies[variant]} />
          <stop offset="1" stopColor="#f9edce" />
        </linearGradient>
        <linearGradient id={uid + "water"} x2=".12" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#bcdbbd" />
          <stop offset=".48" stopColor={currents[variant]} />
          <stop offset="1" stopColor="#6baba7" />
        </linearGradient>
        <pattern id={uid + "grain"} patternUnits="userSpaceOnUse" width="9" height="9">
          <circle cx="1" cy="3" r=".7" fill="#385e53" opacity=".13" />
          <circle cx="6" cy="8" r=".65" fill="#fff9db" opacity=".37" />
        </pattern>
      </defs>
      <rect width="720" height="324" fill={`url(#${uid}sky)`} />
      <circle cx={sunX} cy={sunY} r="29" fill="#f3b477" />
      <g fill="none" stroke="#a87d59" opacity=".65" strokeWidth="1.7" strokeLinecap="round">
        <path d="M374 33 q5 -2 8 3 q2 -6 6 -7 M398 45 q4 -2 6 2 q2 -5 5 -5 M356 47 q3 -1 6 2 q2 -5 4 -5" />
      </g>
      <path
        d="M0 94 Q69 80 119 93 Q170 97 212 76 Q260 49 319 67 Q367 82 397 70 Q460 43 518 81 Q544 97 590 71 Q653 34 720 50 V126 H0Z"
        fill={banks[variant]}
      />
      <path
        d="M0 102 Q84 88 135 105 Q211 118 279 91 Q330 71 379 83 Q444 101 485 95 Q522 82 558 82 Q610 85 650 68 Q681 57 720 67 V127 H0Z"
        fill="#90aa8e"
      />
      <path
        d="M0 108 Q95 86 178 113 Q238 120 310 105 Q395 85 463 100 Q517 110 585 94 Q625 83 670 89 L720 71 V137 H0Z"
        fill="#74957b"
      />
      <g fill="#597d69">
        <path d="M0 103 Q8 94 18 98 Q21 86 34 93 Q44 83 56 93 Q66 89 73 99 Q86 91 96 101 Q113 92 126 102 L145 111 H0Z" />
        <path d="M540 102 Q552 91 567 93 Q575 85 587 91 Q600 77 611 85 Q630 70 645 83 Q654 75 662 81 Q677 65 694 75 Q711 63 720 71 V113Z" />
      </g>
      <path
        d="M0 109 Q105 99 180 114 Q243 127 344 106 Q409 95 467 103 Q517 111 587 100 Q650 90 720 93 V324 H0Z"
        fill={`url(#${uid}water)`}
      />
      <g fill="none" stroke="#faf2ce" strokeLinecap="round">
        <path
          d="M17 117 q76 -7 136 2 m43 7 q42 5 99 -5 m49 -9 q43 -6 74 -5 m41 3 q54 5 97 1 M39 131 q62 -4 86 1 m105 4 q20 -1 38 -3 m268 -12 q19 0 34 -3"
          opacity=".6"
          strokeWidth="2"
        />
        <path
          d="M114 159 q32 -4 56 -1 m-30 6 q12 -2 22 -1 M284 147 q23 -4 41 -2 m-18 6 l16 -1 M361 130 q18 -2 34 -1 M449 142 q12 -1 20 0 M72 195 q24 -3 38 -2 M235 255 q25 -4 57 -2 m-31 6 q12 -1 20 0 M419 228 q27 -3 47 -1 M552 213 q25 -4 52 -2 m-20 5 l12 0 M154 285 q32 -4 59 -1 M322 282 q36 -4 64 0 M510 260 q25 -3 44 0"
          strokeWidth="2.4"
          opacity=".61"
        />
      </g>
      <g fill="none" stroke="#528f88" strokeWidth="1.6" strokeLinecap="round" opacity=".64">
        <path d="M44 151 q23 -2 39 0 M172 163 q15 -2 30 -1 M244 156 q10 -2 20 -1 M370 204 q13 2 23 -1 M322 250 q11 1 22 -1 M573 239 q18 -2 33 -1 M176 308 q20 -2 38 -1 M466 287 q19 -2 31 -1 M555 127 q11 -2 22 -1" />
      </g>
      <path
        d="M66 233 Q119 188 179 196 T288 202 Q320 195 353 172 T432 188 Q469 178 501 154 T586 174"
        fill="none"
        stroke="#f6edce"
        strokeWidth="2"
        strokeDasharray="2 8"
        strokeLinecap="round"
        opacity=".8"
      />
      <path
        d="M0 215 Q18 213 31 204 Q50 194 74 203 Q88 207 89 217 Q105 223 97 232 Q109 235 109 242 Q108 251 69 254 Q43 254 26 265 L0 274Z"
        fill="#ae9a77"
        stroke="#69816b"
        strokeWidth="1.7"
      />
      <path
        d="M0 208 Q21 207 30 200 Q56 187 75 199 Q86 203 86 211 Q105 217 95 225 Q104 230 99 235 Q80 244 55 241 Q20 243 0 259Z"
        fill="#b4bf86"
        stroke="#758f6f"
        strokeWidth="1.7"
      />
      <path
        d="M0 204 Q30 200 44 195 Q57 191 68 196 M4 239 Q22 233 38 232 M70 243 l11 -2"
        fill="none"
        stroke="#e7d6a0"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M720 111 Q686 106 657 117 Q640 122 630 135 Q612 138 604 147 Q596 158 612 161 Q608 174 639 177 Q655 177 659 184 Q669 190 702 184 L720 184Z"
        fill="#a99b77"
        stroke="#6b8369"
        strokeWidth="1.8"
      />
      <path
        d="M720 102 Q686 101 651 113 Q632 117 627 131 Q603 136 600 145 Q597 154 613 155 Q615 165 640 168 Q660 169 666 176 Q679 183 720 172Z"
        fill="#b4c38f"
        stroke="#799673"
        strokeWidth="1.7"
      />
      <path
        d="M609 148 q16 -8 30 -8 M643 166 q16 -1 26 4 M665 119 q13 -6 28 -5"
        stroke="#e0d8a4"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <Willow x={704} y={127} scale={1.42} color="#698d72" />
      <Willow x={646} y={120} scale={0.65} color="#88a084" />
      <ReedBed x={15} y={216} scale={0.76} />
      <ReedBed x={653} y={149} scale={0.43} />
      {!complete && (
        <g transform="translate(631 160) scale(.8)">
          <WaterLily variant={variant} />
        </g>
      )}
      {points.map(([x, y], i) => {
        const passed = i < position;
        const current = i === position;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse cy="9" rx="31" ry="7" fill="#416f67" opacity=".25" />
            {current && (
              <ellipse
                className={playing ? styles.ring : undefined}
                cy="6"
                rx="35"
                ry="12"
                fill="none"
                stroke={wrong ? "#ab4e3d" : "#f9e4a5"}
                strokeWidth="2.6"
                strokeDasharray="29 5 5 5"
              />
            )}
            <path
              d="M-24 -2 Q-23 -8 -12 -11 Q5 -15 21 -9 Q28 -7 28 -1 L25 6 Q17 11 -4 10 Q-21 10 -25 5Z"
              fill={passed ? "#628976" : "#83918a"}
              stroke="#56756b"
              strokeWidth="1.6"
            />
            <path
              d="M-25 -4 Q-22 -11 -8 -12 Q8 -15 23 -9 Q29 -6 26 -2 Q22 4 2 5 Q-17 6 -25 1Z"
              fill={current ? (wrong ? "#f5b69a" : "#f9d984") : passed ? "#a3b897" : "#ccd1b2"}
              stroke={current ? "#715b3b" : "#768c79"}
              strokeWidth={current ? 2 : 1.4}
            />
            <path
              d="M-19 -5 q7 -3 13 -3"
              fill="none"
              stroke="#fff1cd"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {!passed && (
              <text
                x="1"
                y="-1"
                textAnchor="middle"
                dominantBaseline="middle"
                fill={current ? "#283d32" : "#486459"}
                fontSize={current ? 20 : 16}
                fontWeight="680"
                fontFamily="var(--mono)"
              >
                {keyLegend(path[i])}
              </text>
            )}
          </g>
        );
      })}
      <g className={styles.traveller} style={{ transform: `translate(${hippoX}px, ${hippoY - 5}px)` }}>
        <ellipse cy="3" rx="25" ry="4.7" fill="#445f54" opacity=".26" />
        <g
          key={`${position}-${wrong}`}
          className={wrong ? styles.wobble : playing || complete ? styles.hop : undefined}
        >
          <Hippo />
        </g>
        {wrong && (
          <path
            className={styles.splash}
            d="M-38 -5 l-7 -6 M-35 2 l-10 1 M33 -7 l6 -6"
            fill="none"
            stroke="#ffedc5"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}
        {complete && (
          <g transform="translate(30 -17) scale(.6)">
            <WaterLily variant={variant} />
          </g>
        )}
      </g>
      <path d="M0 279 Q33 269 56 277 Q80 280 90 297 Q112 292 130 307 Q138 316 158 324 H0Z" fill="#729577" />
      <path d="M0 284 Q43 275 67 289 Q85 300 95 301 Q118 306 132 324 H0Z" fill="#547d67" />
      <ReedBed x={47} y={295} scale={1} />
      <ReedBed x={8} y={295} scale={0.75} />
      <path
        d="M454 324 Q493 316 528 321 Q550 317 565 302 Q582 288 608 296 Q633 281 660 289 Q694 268 720 270 V324Z"
        fill="#7fa380"
      />
      <path d="M531 324 Q566 315 584 305 Q608 291 632 300 Q679 281 720 281 V324Z" fill="#56816d" />
      <ReedBed x={660} y={304} scale={0.87} />
      <ReedBed x={704} y={295} scale={1.16} />
      <g transform="translate(579 262) scale(.75)">
        <WaterLily variant={variant} />
      </g>
      <g fill="#82a879" stroke="#527b64" strokeWidth="1.1">
        <path d="M119 269 q12 -7 24 -1 l-8 3 8 1 q-6 7 -22 4 q-7 -2 -2 -7Z" />
        <path d="M552 271 q9 -4 16 -1 l-5 3 6 0 q-6 5 -15 3 q-5 -1 -2 -5Z" />
      </g>
      <rect width="720" height="324" fill={`url(#${uid}grain)`} pointerEvents="none" />
    </svg>
  );
}
