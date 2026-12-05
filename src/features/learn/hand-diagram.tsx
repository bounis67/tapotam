import { useId } from "react";
import type { Digit, Finger, Point, Side } from "./keymap";
import { homes, keyCenter } from "./keymap";

type Outline = { digit: Digit; left: Point; right: Point; tip: Point; radius: number };
const pt = (x: number, y: number): Point => ({ x, y });
const between = (a: Point, b: Point, t: number) => pt(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
const move = (a: Point, axis: Point, n: number) => pt(a.x + axis.x * n, a.y + axis.y * n);
const pair = (p: Point) => p.x.toFixed(2) + " " + p.y.toFixed(2);
const command = (kind: string, ...points: Point[]) => kind + " " + points.map(pair).join(" ");
const digits: Digit[] = ["pinky", "ring", "middle", "index", "thumb"];
const webbing = [pt(-129, 87), pt(-110, 72), pt(-83, 61), pt(-52, 62), pt(-19, 91), pt(-4, 122)];
const widths = [11, 13, 13.8, 13.7, 13.5];
const restingOffset = [3, -1, -3, 1, 0];

// The fingertip lands at the centre of its key. Build both edges and the
// rounded pad from that point, so the finger bends without detaching from the hand.
function fingerShape(o: Outline) {
  const base = between(o.left, o.right, 0.5);
  const reach = pt(o.tip.x - base.x, o.tip.y - base.y);
  const length = Math.max(1, Math.hypot(reach.x, reach.y));
  const axis = pt(reach.x / length, reach.y / length),
    normal = pt(axis.y, -axis.x);
  const outside = move(o.tip, normal, o.radius),
    inside = move(o.tip, normal, -o.radius);
  const leftJoint = move(between(base, o.tip, 0.54), normal, o.radius * 1.16);
  const rightJoint = move(between(base, o.tip, 0.52), normal, -o.radius * 1.16);
  const path = [
    command("C", move(o.left, axis, 12), move(leftJoint, axis, -10), leftJoint),
    command("S", move(outside, axis, -13), outside),
    command("C", move(outside, axis, o.radius * 1.35), move(inside, axis, o.radius * 1.35), inside),
    command("C", move(inside, axis, -15), move(rightJoint, axis, 9), rightJoint),
    command("S", move(o.right, axis, 14), o.right),
  ].join(" ");
  return { ...o, path, base, angle: (Math.atan2(axis.x, -axis.y) * 180) / Math.PI };
}
export function HandDiagram({ side, presses }: { side: Side; presses: Finger[] }) {
  const uid = useId();
  const sign = side === "left" ? 1 : -1;
  const origin = keyCenter(homes[side].index);
  const onHand = presses.filter((p) => p.side === side);
  function localTip(digit: Digit, key: string): Point {
    if (key === " ") return pt(digit === "thumb" ? 40 : 0, keyCenter(" ").y - origin.y);
    const center = keyCenter(key);
    return pt((center.x - origin.x) * sign, center.y - origin.y);
  }
  const main = onHand[0];
  let turn = "";
  let inPalmFrame = (p: Point) => p;
  // For a same-hand chord, orient the wrist toward both contacts. Stretching
  // the thumb all the way across a fixed palm produces a self-crossing hand.
  if (onHand.length === 2) {
    const [a, b] = onHand;
    const homeA = localTip(a.digit, homes[side][a.digit]),
      homeB = localTip(b.digit, homes[side][b.digit]);
    const goalA = localTip(a.digit, a.key),
      goalB = localTip(b.digit, b.key);
    const from = between(homeA, homeB, 0.5),
      to = between(goalA, goalB, 0.5);
    const angle =
      Math.atan2(goalB.y - goalA.y, goalB.x - goalA.x) - Math.atan2(homeB.y - homeA.y, homeB.x - homeA.x);
    const radians = Math.max(
      -Math.PI / 3,
      Math.min(Math.PI / 3, Math.atan2(Math.sin(angle), Math.cos(angle))),
    );
    const cos = Math.cos(radians),
      sin = Math.sin(radians);
    turn =
      " translate(" +
      pair(to) +
      ") rotate(" +
      (radians * 180) / Math.PI +
      ") translate(" +
      pair(pt(-from.x, -from.y)) +
      ")";
    inPalmFrame = (p) =>
      pt(from.x + (p.x - to.x) * cos + (p.y - to.y) * sin, from.y - (p.x - to.x) * sin + (p.y - to.y) * cos);
  }
  const destination = main ? inPalmFrame(localTip(main.digit, main.key)) : pt(0, 0);
  const rest = main ? localTip(main.digit, homes[side][main.digit]) : pt(0, 0);
  const altReach = main?.key === "altgr";
  const travel = Math.hypot(destination.x - rest.x, destination.y - rest.y);
  const follow = altReach ? 0.7 : Math.min(0.6, 0.24 + travel / 240);
  const shift = pt((destination.x - rest.x) * follow, (destination.y - rest.y) * follow);
  const palm = (p: Point) => pt(p.x + shift.x, p.y + shift.y);
  const shapes = digits.map((digit, i) => {
    const press = onHand.find((p) => p.digit === digit);
    const home = localTip(digit, homes[side][digit]);
    const tip = press
      ? inPalmFrame(localTip(digit, press.key))
      : pt(home.x + shift.x * (altReach ? 0.85 : 0.38), home.y + restingOffset[i] + shift.y * 0.38);
    return fingerShape({
      digit,
      left: i === 0 ? palm(webbing[i]) : between(palm(webbing[i]), tip, 0.12),
      right: i === digits.length - 1 ? palm(webbing[i + 1]) : between(palm(webbing[i + 1]), tip, 0.12),
      tip,
      radius: widths[i],
    });
  });
  const start = palm(pt(-108, 169));
  const contour = [
    command("M", start),
    command("C", palm(pt(-105, 139)), palm(pt(-128, 117)), shapes[0].left),
    ...shapes.flatMap((f, i) =>
      i === 0 ? [f.path] : [command("Q", palm(pt(webbing[i].x, webbing[i].y + 5)), f.left), f.path],
    ),
    command("C", palm(pt(-8, 144)), palm(pt(-32, 150)), palm(pt(-35, 169))),
    command("Q", palm(pt(-69, 178)), start),
    "Z",
  ].join(" ");
  return (
    <g
      transform={"translate(" + pair(origin) + ") scale(" + sign + " 1)" + turn}
      className="svg-hand"
      data-hand={side}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={uid + "-skin"} x1="0" x2="1" y1="0" y2=".8">
          <stop stopColor="#fff3dc" />
          <stop offset=".52" stopColor="#f5d3b8" />
          <stop offset="1" stopColor="#dbaf93" />
        </linearGradient>
        <linearGradient
          id={uid + "-fade"}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1={136 + shift.y}
          y2={175 + shift.y}
        >
          <stop stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id={uid + "-wrist"} maskUnits="userSpaceOnUse" x="-280" y="-180" width="510" height="420">
          <rect x="-280" y="-180" width="510" height="420" fill={"url(#" + uid + "-fade)"} />
        </mask>
      </defs>
      <g mask={"url(#" + uid + "-wrist)"}>
        <path d={contour} className="palm-outline" style={{ fill: "url(#" + uid + "-skin)" }} />
        {shapes.map((f) => {
          const active = onHand.some((p) => p.digit === f.digit);
          const primary = presses[0]?.side === side && presses[0]?.digit === f.digit;
          const nail = f.radius * 0.53,
            crease = between(f.base, f.tip, 0.54);
          const pigment = primary ? "#f28862" : "#e6b75f";
          const grad = uid + "-" + f.digit;
          return (
            <g
              key={f.digit}
              data-digit={side + "-" + f.digit}
              data-pressed={active || undefined}
              data-primary={primary || undefined}
            >
              {active && (
                <>
                  <linearGradient
                    id={grad}
                    gradientUnits="userSpaceOnUse"
                    x1={f.tip.x}
                    y1={f.tip.y}
                    x2={f.base.x}
                    y2={f.base.y}
                  >
                    <stop stopColor={pigment} stopOpacity=".96" />
                    <stop offset=".65" stopColor={pigment} stopOpacity=".82" />
                    <stop offset="1" stopColor={pigment} stopOpacity="0" />
                  </linearGradient>
                  <path
                    fill={"url(#" + grad + ")"}
                    d={[
                      command("M", f.left),
                      f.path,
                      command("Q", between(f.base, f.tip, 0.15), f.left),
                      "Z",
                    ].join(" ")}
                  />
                </>
              )}
              <g transform={"translate(" + pair(f.tip) + ") rotate(" + f.angle + ")"}>
                <path
                  className="nail"
                  vectorEffect="non-scaling-stroke"
                  transform={"scale(" + nail + " " + f.radius * 0.7 + ")"}
                  d="M -.91 .16 Q -1 -.51 -.66 -.65 Q 0 -.97 .66 -.65 Q 1 -.51 .91 .16 L .77 .48 Q .63 .72 0 .76 Q -.63 .71 -.77 .48 Z"
                />
                {active && (
                  <g className="contact-point">
                    <circle r={f.radius * 0.31} />
                    <circle r={f.radius * 0.14} />
                  </g>
                )}
              </g>
              <g className="joint-line" transform={"translate(" + pair(crease) + ") rotate(" + f.angle + ")"}>
                <path
                  d={
                    "M " +
                    -f.radius * 0.43 +
                    " 0 Q 0 2.4 " +
                    f.radius * 0.46 +
                    " 0 M " +
                    -f.radius * 0.28 +
                    " 3 Q 0 4.3 " +
                    f.radius * 0.29 +
                    " 3"
                  }
                />
              </g>
            </g>
          );
        })}
        <g className="palm-crease" transform={"translate(" + pair(shift) + ")"}>
          <path d="M -111 94 Q -106 106 -95 119 M -86 87 Q -82 97 -77 106 M -52 91 Q -53 101 -57 111 M -14 119 C -28 123 -38 137 -41 148" />
        </g>
      </g>
    </g>
  );
}
