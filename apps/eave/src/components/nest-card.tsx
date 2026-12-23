import { href } from "@/lib/base-path";
import { type Nest, TYPES } from "@/lib/nests";
import { NestDrawing } from "./nest-drawing";

export function NestCard({ nest }: { nest: Nest }) {
  return (
    <a className="card" href={href(`/nests/${nest.no}/`)} data-card-link="">
      <span className="card__head l2">
        <b>{TYPES[nest.type].name}</b>
        <span>Since {nest.since}</span>
      </span>
      <NestDrawing nest={nest} />
      <span className="card__foot">
        <span className="l2 card__place">
          <span>No. {nest.no}</span>
          <span>{nest.wall}</span>
          <span>Row {nest.row}</span>
        </span>
        <span className="h5">
          {nest.chicks} chicks / {nest.width} cm
        </span>
        <span className="l1">{nest.lining}</span>
      </span>
    </a>
  );
}
