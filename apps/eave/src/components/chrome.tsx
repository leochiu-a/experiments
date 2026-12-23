import type { ReactNode } from "react";
import { usePage } from "@/engine/use-page";
import { href } from "@/lib/base-path";
import { Letter } from "./letter";
import { Icon, LongArrow, Mark, Ring } from "./marks";
import { Go, Roll } from "./ui";

const PAGES = [
  { to: "/", label: "Home" },
  { to: "/nests/", label: "Pick a nest" },
  { to: "/contact/", label: "Find us" },
];

/** What every page stands in: the header, the way down, the menu, the letter and the page itself. */
export function Page({
  name,
  trail,
  children,
}: {
  name: "home" | "nests" | "nest" | "contact";
  /** Inner pages say where they are at the left edge; the home page shows how far down it is. */
  trail?: { to?: string; label: string }[];
  children: ReactNode;
}) {
  const root = usePage(name);
  return (
    <div className="page" ref={root} data-page={name}>
      <a className="skip l1" href="#main">
        Skip to the page
      </a>
      <header>
        <a
          className="seal"
          href={name === "home" ? "#top" : href("/")}
          aria-label={name === "home" ? "Eave, back to top" : "Eave, home"}
          data-tone="picture"
        >
          <Mark />
          <Ring />
        </a>
        <nav className="nav wide-only" aria-label="Pages" data-tone="picture">
          <Go to="/nests/" className="nav__lead h6">
            <Roll text={"Pick\na nest"} kind="turn" />
          </Go>
          <Go call className="l2">
            <Roll text="Send word" />
          </Go>
          <Go to="/contact/" className="l2">
            <Roll text="Find us" />
          </Go>
        </nav>
        <button type="button" className="menu-button l2 small-only" data-open="menu" data-tone="picture">
          Menu
          <Icon name="dots" />
        </button>
        {trail ? (
          <nav className="trail l2 wide-only" aria-label="You are here" data-tone="picture">
            {[{ to: "/", label: "Home" }, ...trail].map(({ to, label }, i, all) =>
              i < all.length - 1 ? (
                <Go key={label} to={to}>
                  <Roll text={label} />
                </Go>
              ) : (
                <span key={label} aria-current="page">
                  {label}
                </span>
              ),
            )}
          </nav>
        ) : (
          <>
            <div className="depth wide-only" data-tone="picture" data-depth="">
              <div className="depth__line" />
              <div
                className="depth__thumb l1"
                role="slider"
                tabIndex={0}
                aria-label="How far down the page"
                aria-orientation="vertical"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={0}
              >
                00
              </div>
            </div>
            <div className="way-down l2 wide-only" data-tone="picture" aria-hidden="true">
              <LongArrow />
              Scroll
            </div>
          </>
        )}
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <dialog className="menu dark" data-dialog="menu" aria-label="Menu">
        <button type="button" className="menu-button l2" data-close="">
          Close
          <Icon name="plus" className="icon icon--turned" />
        </button>
        <div className="menu__title">
          <p className="a1" data-part="script">
            The
          </p>
          <p className="h1" data-part="head">
            Menu
          </p>
        </div>
        <nav className="menu__list h6" aria-label="Pages">
          {PAGES.map(({ to, label }) => (
            <Go key={to} to={to}>
              <span data-part="box">{label}</span>
            </Go>
          ))}
          <Go call>
            <span data-part="box">Send word</span>
          </Go>
        </nav>
        <div data-part="box">
          <Mark />
        </div>
      </dialog>
      <Letter />
    </div>
  );
}
