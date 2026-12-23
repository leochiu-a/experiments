// Converted from the original page markup by scripts/html-to-jsx.mjs.
export function PrinterMarks() {
  return (
    <>
      <a className="skip agate" href="#stories">
        Skip to the stories
      </a>
      {/* Printer's marks, drawn once and used by reference. */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <symbol id="reg" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="1" />
          <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="1" />
        </symbol>
        <symbol id="crop" viewBox="0 0 20 20">
          <path d="M0 15.5h12M15.5 0v12" stroke="currentColor" strokeWidth="1" fill="none" />
        </symbol>
      </svg>
    </>
  );
}
