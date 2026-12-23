import { Mark } from "./marks";

// The bay as a bird would draw it: a road, fields, roofs, what there is to eat and where to land.
// An invented place, laid out by the few numbers below.
const noise = (n: number) => {
  const x = Math.sin(n * 91.7) * 24634.6345;
  return x - Math.floor(x);
};
const shore = (x: number) => 640 - x * 0.2 + 26 * Math.sin(x / 190) + 12 * Math.sin(x / 61);

const ROOFS = Array.from({ length: 150 }, (_, i) => {
  const x = 330 + noise(i) * 760;
  const y = shore(x) - 46 - noise(i + 200) ** 1.4 * 290;
  return { x, y, w: 9 + noise(i + 400) * 17, h: 7 + noise(i + 600) * 9 };
}).filter(({ x, y }) => Math.abs(y - (430 - (x - 300) * 0.2)) > 16 && Math.hypot(x - 700, y - 300) > 74);

const PLACES = [
  { x: 420, y: 498, name: "Rice, both sides" },
  { x: 560, y: 236, name: "Mud, best in April" },
  { x: 880, y: 392, name: "Midges after five" },
  { x: 1010, y: 214, name: "Power line, long" },
];
const at = (n: number) => +n.toFixed(1);

export function HouseMap() {
  const coast = Array.from({ length: 81 }, (_, i) => `${i * 20} ${at(shore(i * 20))}`).join("L");
  return (
    <div className="map" data-reveal="box">
      <svg
        viewBox="0 0 1600 900"
        role="img"
        aria-label="A drawn map of the bay: the house stands between the road and the beach, with rice fields, mud and a long power line around it"
      >
        <path className="map__sea" d={`M0 900L${coast}L1600 900Z`} />
        <path className="map__line map__line--thin" d={`M${coast}`} />
        <g className="map__fields">
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${352 + i * 17} ${472 - i * 4}l22 74`} />
          ))}
          <path d="M344 474L506 436L532 508L366 548Z" />
        </g>
        <path className="map__road" d="M180 470C360 420 520 390 700 352S1080 280 1240 190S1420 60 1470 0" />
        <path
          className="map__road map__road--small"
          d="M700 352C690 300 640 220 648 120S600 30 590 0M700 352C716 400 726 430 742 476M960 300C948 250 990 190 980 110S1050 30 1060 0"
        />
        <path className="map__wire" d="M860 20C900 120 960 180 1040 214S1250 260 1330 330" />
        {[0.1, 0.35, 0.6, 0.85].map((t) => (
          <path key={t} className="map__line" d={`M${at(880 + t * 440)} ${at(60 + t * 240)}v-9m-5 2h10`} />
        ))}
        {ROOFS.map(({ x, y, w, h }) => (
          <rect
            key={x}
            className="map__roof"
            x={at(x)}
            y={at(y)}
            width={at(w)}
            height={at(h)}
            transform={`rotate(-12 ${at(x)} ${at(y)})`}
          />
        ))}
        <circle className="map__line" cx="700" cy="300" r="4" />
        {PLACES.map(({ x, y, name }) => (
          <g key={name} transform={`translate(${x} ${y})`} className="map__place">
            <circle r="3.4" />
            <text x="12" y="4">
              {name}
            </text>
          </g>
        ))}
      </svg>
      <div className="map__pin l2">
        <span>
          <b>The house</b>
          Open March to August
        </span>
        <Mark />
      </div>
    </div>
  );
}
