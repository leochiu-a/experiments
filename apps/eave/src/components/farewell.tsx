import type { PictureName } from "@/lib/pictures";
import { LongArrow, Mark } from "./marks";
import { CircleLink, Picture } from "./ui";

/** The last picture, which closes to a small window over the dark end of the page. */
export function Farewell({ name, alt }: { name: PictureName; alt: string }) {
  return (
    <>
      <section className="last" data-zone="picture" data-scene="last">
        <div className="last__clip" data-last-clip="">
          <div className="last__text on-picture">
            <p className="l1 last__note" data-reveal="text">
              You do not have to decide from Java. Fly past, look under the roof, sit on the wire for an
              evening. The beam will still be there in the morning.
            </p>
            <div className="last__title">
              <h2 className="h1" data-reveal="head">
                Sea from
                <br />
                every beam
              </h2>
              <p className="c1" data-reveal="head">
                And a warm wall
              </p>
              <div data-reveal="box">
                <CircleLink to="/nests/" text={"See the\nfree nests"} />
              </div>
            </div>
          </div>
          <div className="last__picture">
            <Picture name={name} alt={alt} />
            <div className="shade shade--all" />
          </div>
        </div>
      </section>
      <footer className="end dark" data-zone="dark" data-scene="end">
        <div className="end__body" data-end="">
          <div className="end__middle">
            <div className="stamp" data-part="box">
              <Mark />
            </div>
            <p className="h2" data-part="head">
              See you in March
            </p>
            <div className="l1" data-part="box">
              <p className="regular">Front door</p>
              <p>Third beam from the left, facing the sea</p>
            </div>
          </div>
          <div className="end__foot l1">
            <div>
              <p data-part="text">Eave.</p>
              <p className="regular" data-part="text">
                An invented house. Nothing here is for sale or for rent
              </p>
            </div>
            <div>
              <p className="regular" data-part="text">
                After the motion of
              </p>
              <p data-part="text">
                <a href="https://www.era-residence.com/" target="_blank" rel="noreferrer">
                  ERA Residence, by The First The Last
                </a>
              </p>
            </div>
          </div>
        </div>
        <a className="to-top l2 wide-only" href="#main">
          To top
          <LongArrow />
        </a>
      </footer>
    </>
  );
}
