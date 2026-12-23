import type { Nest } from "@/lib/nests";

// The sheet each nest is drawn on: a cut through the wall above, the cup from the top below, both to
// scale with its measurements. One unit is a millimetre.

/** A steady random number for a place in a drawing, so the server and the browser draw the same. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};
const at = (value: number) => +value.toFixed(1);

/** The lumps of mud, once per page; every drawing uses them through <use>. */
export function MudSymbols() {
  const rows = 6;
  return (
    <svg width="0" height="0" className="symbols" aria-hidden="true">
      <symbol id="mud" viewBox="0 0 200 100" preserveAspectRatio="none">
        {Array.from({ length: rows }, (_, row) => {
          const y = 8 + row * 15.5;
          const half = 100 * Math.sqrt(1 - ((y - 8) / 96) ** 2);
          const n = Math.round(half / 8.4);
          return Array.from({ length: n }, (_, i) => {
            const k = row * 40 + i;
            const x = 100 - half + ((i + 0.5 + (noise(k) - 0.5) * 0.4) * 2 * half) / n;
            return (
              <ellipse
                key={k}
                cx={at(x)}
                cy={at(y + (noise(k + 9) - 0.5) * 5)}
                rx={at(8.6 + noise(k + 3) * 2.6)}
                ry={at(7.6 + noise(k + 5) * 2)}
                fill={["#b99c80", "#a88a6f", "#c6ab90", "#b09378"][Math.floor(noise(k + 7) * 4)]}
              />
            );
          });
        })}
      </symbol>
      <symbol id="rim" viewBox="0 0 200 200">
        {Array.from({ length: 44 }, (_, i) => {
          const a = (i / 44) * Math.PI * 2;
          const r = 86 + noise(i) * 5;
          return (
            <ellipse
              key={i}
              cx={at(100 + Math.cos(a) * r)}
              cy={at(100 + Math.sin(a) * r)}
              rx={at(9 + noise(i + 60) * 3)}
              ry={at(8 + noise(i + 90) * 2)}
              fill={["#b99c80", "#a88a6f", "#c6ab90"][i % 3]}
            />
          );
        })}
      </symbol>
    </svg>
  );
}

function Size({ x1, y1, x2, y2, text }: { x1: number; y1: number; x2: number; y2: number; text: string }) {
  const flat = y1 === y2;
  return (
    <g className="drawing__size">
      <path d={`M${x1} ${y1}L${x2} ${y2}`} />
      <path d={flat ? `M${x1} ${y1 - 5}v10M${x2} ${y2 - 5}v10` : `M${x1 - 5} ${y1}h10M${x2 - 5} ${y2}h10`} />
      <text
        x={flat ? (x1 + x2) / 2 : x1 - 10}
        y={flat ? y1 + 16 : (y1 + y2) / 2 + 4}
        textAnchor={flat ? "middle" : "end"}
      >
        {text}
      </text>
    </g>
  );
}

/** Beams, a shelf or a lintel around the cup. */
function Setting({ nest, cx, top, half }: { nest: Nest; cx: number; top: number; half: number }) {
  if (nest.type === "rafter")
    return (
      <>
        <path className="drawing__wood" d={`M30 ${top - 58}H390V${top - 34}H30z`} />
        {[cx - half - 52, cx + half + 24].map((x) => (
          <path key={x} className="drawing__solid" d={`M${x} ${top - 34}h28v42h-28z`} />
        ))}
      </>
    );
  if (nest.type === "ledge") {
    const foot = top + nest.depth * 10 * 0.92;
    return (
      <>
        <path
          className="drawing__stone"
          d={`M${cx - 130} ${foot}V${top - 20}a130 100 0 0 1 260 0V${foot}z`}
        />
        <path className="drawing__solid" d={`M${cx - 156} ${foot}h312v18h-312z`} />
      </>
    );
  }
  return (
    <>
      <path className="drawing__stone" d={`M60 ${top - 10}h56v170H60zM304 ${top - 10}h56v170h-56z`} />
      <path className="drawing__wood" d={`M40 ${top - 60}H380V${top - 10}H40z`} />
      <path className="drawing__solid" d={`M40 ${top - 66}H380v6H40z`} />
    </>
  );
}

export function NestDrawing({ nest, title }: { nest: Nest; title?: string }) {
  const cx = 210;
  const half = nest.width * 5;
  const depth = nest.depth * 10;
  const top = 110;
  const plan = 325;
  return (
    <svg
      className="drawing"
      viewBox="0 0 420 420"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <Setting nest={nest} cx={cx} top={top} half={half} />
      <path
        className="drawing__straw"
        d={`M${cx - half * 0.7} ${top}q${half * 0.3} -12 ${half * 0.6} -3t${half * 0.8} 2z`}
      />
      <use href="#mud" x={cx - half} y={top - 4} width={half * 2} height={depth} />
      <Size
        x1={cx - half}
        y1={top + depth + 34}
        x2={cx + half}
        y2={top + depth + 34}
        text={`${nest.width} cm`}
      />
      <Size x1={cx - half - 74} y1={top} x2={cx - half - 74} y2={top + depth} text={`${nest.depth} cm`} />
      <circle className="drawing__straw" cx={cx} cy={plan} r={half * 0.84} />
      <use href="#rim" x={cx - half} y={plan - half} width={half * 2} height={half * 2} />
      {Array.from({ length: nest.chicks }, (_, i) => {
        const a = (i / nest.chicks) * Math.PI * 2 + nest.no;
        const r = nest.chicks > 1 ? half * 0.3 : 0;
        return (
          <ellipse
            key={i}
            className="drawing__egg"
            rx={half * 0.17}
            ry={half * 0.125}
            transform={`translate(${at(cx + Math.cos(a) * r)} ${at(plan + Math.sin(a) * r)}) rotate(${at((a * 180) / Math.PI + 30)})`}
          />
        );
      })}
      <text className="drawing__note" x={cx + half + 22} y={plan + half - 4}>
        From above
      </text>
    </svg>
  );
}
