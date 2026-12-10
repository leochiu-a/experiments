import { createFileRoute } from "@tanstack/react-router";
import { Story } from "@/components/Story";

export const Route = createFileRoute("/")({ component: Home });

const CartIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM1 2h3.3l2.7 12.6c.1.8.8 1.4 1.6 1.4h9.9c.8 0 1.4-.5 1.6-1.2L22 6H5.7L5.1 3.3A1.7 1.7 0 0 0 3.4 2H1Z" />
  </svg>
);

function Home() {
  return (
    <>
      <header className="header">
        <a className="logo" href="#">
          Maison Crumb
        </a>
        <nav className="nav">
          <a href="#">Shop</a>
          <a href="#">Our story</a>
          <a href="#">Bakes</a>
          <a href="#">Visit</a>
        </nav>
        <a className="cart" href="#">
          Cart <CartIcon />
        </a>
      </header>
      <Story />
      <footer className="footer">
        <div>
          <h2 className="display">Fresh every morning.</h2>
          <p>Maison Crumb · Open daily from 7am</p>
        </div>
      </footer>
    </>
  );
}
