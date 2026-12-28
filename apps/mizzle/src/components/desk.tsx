import { WEATHERS } from "@/lib/copy";

// A picture of a program that does not exist, built from boxes: the machine stands in its middle. The clips are when
// each weather runs, in shares of the day.
const CLIPS = [[0, 16], [9, 14], [14, 18], [26, 17], [40, 15], [38, 25], [62, 12], [70, 20]]; // prettier-ignore
const ROOMS = ["Landing", "Kitchen", "Under the stairs", "Bathroom", "Good room", "Back bedroom"];
const SETTINGS = [
  ["room", "Back bedroom"],
  ["from", "06:00"],
  ["until", "supper"],
  ["strength", "polite"],
  ["ceiling", "low"],
  ["window", "shut"],
  ["thunder", "ask first"],
  ["cat", "warned"],
  ["repeat", "if asked"],
];
const RIGHT = [0, 1, 2, 3];
const LEFT = [4, 5, 6, 7];

export function Desk() {
  return (
    <div className="desk" data-desk="" aria-hidden="true">
      <div className="desk__bar">
        <i />
        <i />
        <i />
        <span>weather desk · back bedroom</span>
      </div>
      <div className="desk__rooms">
        <p className="desk__head">House</p>
        <p className="desk__sub">Rooms</p>
        {ROOMS.map((room) => (
          <p key={room} className={room === "Back bedroom" ? "desk__room desk__room--on" : "desk__room"}>
            {room}
          </p>
        ))}
        <p className="desk__sub">Outdoors</p>
        <p className="desk__room desk__room--off">not our business</p>
      </div>
      <div className="desk__hole" data-hole="">
        <svg className="leads" viewBox="0 0 716 422" preserveAspectRatio="none">
          {RIGHT.map((i) => (
            <path
              key={i}
              data-lead=""
              pathLength={1}
              d={`M${648 - (i % 2) * 14} ${24 + i * 17}H${468 + i * 22}L${392 + i * 16} ${98 + i * 22}`}
            />
          ))}
          {LEFT.map((i, k) => (
            <path
              key={i}
              data-lead=""
              pathLength={1}
              d={`M${68 + (k % 2) * 14} ${347 + k * 17}H${228 + k * 24}L${318 + k * 18} ${262 + k * 26}`}
            />
          ))}
        </svg>
        <ul className="labels labels--right">
          {RIGHT.map((i) => (
            <li key={i} data-label="">
              {WEATHERS[i].part.toUpperCase()}
            </li>
          ))}
        </ul>
        <ul className="labels labels--left">
          {LEFT.map((i) => (
            <li key={i} data-label="">
              {WEATHERS[i].part.toUpperCase()}
            </li>
          ))}
        </ul>
        <img
          className="still"
          src={`${import.meta.env.BASE_URL}img/desk.webp`}
          alt=""
          width="1000"
          height="590"
          loading="lazy"
        />
      </div>
      <div className="desk__settings">
        <p className="desk__head">Saturday</p>
        {SETTINGS.map(([key, value]) => (
          <p key={key} className="desk__setting">
            <span>{key}</span>
            <b>{value}</b>
          </p>
        ))}
      </div>
      <div className="desk__plan">
        <div className="desk__tools">
          <span className="desk__clock" data-clock="">
            06:00
          </span>
          <span>indoors</span>
        </div>
        <div className="desk__names">
          {WEATHERS.map((w) => (
            <p key={w.id} style={{ color: w.colour }}>
              {w.name}
            </p>
          ))}
        </div>
        <div className="desk__lanes">
          {WEATHERS.map((w, i) => (
            <p key={w.id} style={{ "--c": w.colour, "--l": `${CLIPS[i][0]}%`, "--w": `${CLIPS[i][1]}%` }}>
              <b>{w.name}</b>
            </p>
          ))}
          <i className="desk__playhead" data-playhead="" />
        </div>
      </div>
    </div>
  );
}
