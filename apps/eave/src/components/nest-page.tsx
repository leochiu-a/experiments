import { type Nest, similarTo, TYPES } from "@/lib/nests";
import type { PictureName } from "@/lib/pictures";
import { Amenities } from "./amenities";
import { Page } from "./chrome";
import { Farewell } from "./farewell";
import { Icon } from "./marks";
import { NestCard } from "./nest-card";
import { MudSymbols, NestDrawing } from "./nest-drawing";
import { Button, Divider, Picture } from "./ui";

const SHOTS: Record<Nest["type"], { name: PictureName; alt: string }[]> = {
  rafter: [
    { name: "rafter", alt: "Three nests between wooden beams, a swallow leaving the middle one" },
    { name: "living", alt: "The dining room with a row of nests over four arches" },
    { name: "terrace", alt: "The terrace set for breakfast under the pergola" },
  ],
  ledge: [
    { name: "ledge", alt: "A swallow in a nest on a stone shelf, framed by flowers" },
    { name: "court", alt: "The courtyard, with a tree and flowers down the white walls" },
    { name: "garden", alt: "Two chairs on the lawn in front of a flowering wall" },
  ],
  lintel: [
    { name: "lintel", alt: "Three nests under an old beam over a door, four swallows on a wire in front" },
    { name: "wire", alt: "Swallows on three wires in front of the sea" },
    { name: "bedroom", alt: "A bedroom open to the terrace through three arches" },
  ],
};

export function NestPage({ nest }: { nest: Nest }) {
  const type = TYPES[nest.type];
  const shots = SHOTS[nest.type];
  const facts = [
    ["Chicks", nest.chicks],
    ["Across the rim", `${nest.width} cm`],
    ["Depth", `${nest.depth} cm`],
    ["Above the floor", `${nest.height} m`],
  ];
  return (
    <Page name="nest" trail={[{ to: "/nests/", label: "Pick a nest" }, { label: `${nest.no}` }]}>
      <MudSymbols />
      <section className="lot light" data-zone="light">
        <div className="lot__sheet">
          <button
            type="button"
            className="lot__plan"
            data-shot="0"
            aria-label={`Enlarge the drawing of nest ${nest.no}`}
            data-reveal="box"
          >
            <NestDrawing
              nest={nest}
              title={`Nest ${nest.no}, cut through and from above: ${nest.width} by ${nest.depth} centimetres`}
            />
          </button>
          {shots.map((shot, i) => (
            <button
              key={shot.name}
              type="button"
              className="lot__shot"
              data-shot={i + 1}
              aria-label={`Enlarge: ${shot.alt}`}
            >
              <span data-reveal="slide">
                <Picture name={shot.name} sizes="(min-width: 992px) 54vw, 90vw" />
              </span>
            </button>
          ))}
        </div>
        <div className="lot__info">
          <i className="lot__line" />
          <div>
            <h1 className="h3" data-reveal="head">
              No. {nest.no}
            </h1>
            <p className="l2" data-reveal="box">
              <b>{type.name}</b>
              <br />
              {nest.wall}, row {nest.row}
            </p>
          </div>
          <dl data-reveal="box">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className="l1 regular">{name}</dt>
                <dd className="h5">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="lot__more" data-tabs="" data-reveal="box">
            <div role="tablist" aria-label="More about this nest" className="l1">
              <button type="button" role="tab" id="tab-info" aria-selected="true" aria-controls="panel-info">
                Info
              </button>
              <button
                type="button"
                role="tab"
                id="tab-extras"
                aria-selected="false"
                aria-controls="panel-extras"
                tabIndex={-1}
              >
                Extras
              </button>
              <i data-tab-mark="" />
            </div>
            <div role="tabpanel" id="panel-info" aria-labelledby="tab-info" data-panel="">
              <p className="p1" data-part="text">
                {type.text}
              </p>
            </div>
            <div role="tabpanel" id="panel-extras" aria-labelledby="tab-extras" data-panel="" hidden>
              <ul className="tags p2" data-part="box">
                {[
                  ...type.benefits,
                  `Lined with ${nest.lining.toLowerCase()}`,
                  `First mud in ${nest.since}`,
                ].map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="lot__act" data-reveal="box">
            <Button call text="Ask for it" />
          </div>
        </div>
      </section>
      <Amenities />
      <section className="arch similar light" data-zone="light">
        <h2 className="h3" data-reveal="head">
          Close by
        </h2>
        <Divider />
        <p className="l1 motto" data-reveal="text">
          Other nests of about the same size
        </p>
        <div className="list list--pairs">
          {similarTo(nest).map((other) => (
            <NestCard key={other.no} nest={other} />
          ))}
        </div>
      </section>
      <Farewell name="terrace" alt="The terrace set for breakfast under a pergola of bougainvillea" />
      <dialog className="viewer light" data-dialog="viewer" aria-label={`Pictures of nest ${nest.no}`}>
        <button type="button" className="round" data-close="" aria-label="Close">
          <Icon name="plus" className="icon icon--turned" />
        </button>
        <div className="viewer__stage" data-stage="">
          <div data-view="">
            <NestDrawing nest={nest} title={`Drawing of nest ${nest.no}`} />
          </div>
          {shots.map((shot) => (
            <div data-view="" key={shot.name} hidden>
              <Picture name={shot.name} alt={shot.alt} />
            </div>
          ))}
        </div>
        <div className="viewer__bar l1">
          <button type="button" data-turn="-1" aria-label="Previous picture">
            <Icon name="left" />
          </button>
          <span aria-live="polite">
            <span data-view-now="">1</span> / {shots.length + 1}
          </span>
          <button type="button" data-turn="1" aria-label="Next picture">
            <Icon name="right" />
          </button>
          <button type="button" data-zoom="" aria-pressed="false">
            Closer
          </button>
        </div>
      </dialog>
    </Page>
  );
}
