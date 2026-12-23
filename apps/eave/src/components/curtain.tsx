import { Mark } from "./marks";

/** The dark sheet a visit starts behind; an arch opens in it onto the first picture (engine/curtain.ts). */
export function Curtain() {
  return (
    <div className="curtain dark" data-curtain="" aria-hidden="true">
      <div className="curtain__arches">
        <i />
        <i />
      </div>
      <p className="curtain__word">Eave</p>
      <i className="curtain__frame" />
      <div className="curtain__text">
        <div data-part="box">
          <Mark />
        </div>
        <div className="curtain__title">
          <p className="c1" data-part="head">
            East coast
          </p>
          <div>
            <p className="h3" data-part="head">
              Under
              <br />
              the eaves
            </p>
            <p className="a2" data-part="script">
              April
            </p>
          </div>
          <p className="c1" data-part="head">
            Taiwan
          </p>
        </div>
        <div className="curtain__foot">
          <i className="curtain__load">
            <i data-load="" />
          </i>
          <div className="l1">
            <p data-part="text">Eave</p>
            <p data-part="text">A roof to return to.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
