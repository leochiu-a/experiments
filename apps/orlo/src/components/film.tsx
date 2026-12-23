import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { hold } from "@/engine/scroll";
import { href } from "@/lib/base-path";
import { motionOn } from "@/lib/motion";

/** A small film in the corner of the first window, and the same one large. */
export function Film() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const cursor = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const box = dialog.current!;
    const film = video.current!;
    const release = hold();
    document.documentElement.dataset.over = "";
    box.showModal();
    film.currentTime = 0;
    if (motionOn()) film.play().catch(() => {});
    return () => {
      film.pause();
      delete document.documentElement.dataset.over;
      release();
    };
  }, [open]);

  const flip = () => (video.current!.paused ? video.current!.play() : video.current!.pause());
  const follow = (e: React.PointerEvent) => {
    const c = cursor.current!;
    c.style.translate = `${e.clientX}px ${e.clientY}px`;
    const over = (e.target as Element).closest(".film-frame");
    c.dataset.state = over ? "flip" : "close";
  };
  return (
    <>
      <button
        type="button"
        className="film-open"
        onClick={() => setOpen(true)}
        aria-label="Play the film, 12 seconds"
      >
        <img src={href("/film/orlo.webp")} alt="" width={480} height={270} />
        <span>Play</span>
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="film"
          aria-label="The film"
          onClose={() => setOpen(false)}
          onPointerMove={follow}
          onClick={(e) => {
            if (!(e.target as Element).closest(".film-frame")) dialog.current!.close();
          }}
        >
          <div className="film-frame" onClick={flip}>
            <video
              ref={video}
              src={href("/film/orlo.mp4")}
              poster={href("/film/orlo.webp")}
              muted
              loop
              playsInline
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
            <button
              type="button"
              className="film-flip"
              onClick={(e) => {
                e.stopPropagation();
                flip();
              }}
            >
              <Icon of={playing ? "pause" : "play"} />
              <span className="sr">{playing ? "Pause" : "Play"}</span>
            </button>
          </div>
          <button type="button" className="film-close" onClick={() => dialog.current!.close()}>
            <Icon of="close" />
            <span className="sr">Close the film</span>
          </button>
          <i ref={cursor} className="film-cursor" aria-hidden="true">
            <Icon of={playing ? "pause" : "play"} />
            <Icon of="close" />
          </i>
        </dialog>
      )}
    </>
  );
}
