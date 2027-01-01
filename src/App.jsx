import { useEffect, useState } from "react";
import content from "./content.json";
import config from "./config.json";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Services from "./pages/Services.jsx";
import Contact from "./pages/Contact.jsx";
import Book from "./pages/Book.jsx";
import Shop from "./pages/Shop.jsx";
import Admin from "./pages/Admin.jsx";
import ShopAdmin from "./pages/ShopAdmin.jsx";

// the page is chosen from the address: #/about, #/shop and so on
function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "");
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const change = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return route;
}

const main = config.mode === "shop" ? ["shop", "Shop"] : config.mode === "own" ? ["book", config.link] : null;

export default function App() {
  const route = useRoute();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [route]);
  const pages = {
    "": <Home main={main} />, about: <About />, services: <Services main={main} />, contact: <Contact main={main} />,
    ...(config.mode === "shop" ? { shop: <Shop />, admin: <ShopAdmin /> } : {}),
    ...(config.mode === "own" ? { book: <Book />, admin: <Admin /> } : {}),
  };
  const links = [["", "Home"], ["about", "About"], ["services", "Services"], ["contact", "Contact"]];
  return (
    <div className={`theme-${content.theme} look-${content.look || "classic"}`}>
      <header className="bar">
        <a className="brand" href="#/">{content.brand}</a>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>&#9776;</button>
        <nav className={open ? "open" : ""}>
          {links.map(([path, label]) => (
            <a key={path} href={`#/${path}`} className={route === path ? "active" : ""}>{label}</a>
          ))}
          {main && <a className="button small" href={`#/${main[0]}`}>{main[1]}</a>}
        </nav>
      </header>
      <main key={route}>{pages[route] || pages[""]}</main>
      <footer>
        <strong>{content.brand}</strong>
        <p>{content.tagline}</p>
        {config.mode !== "none" && <a href="#/admin">Owner sign in</a>}
      </footer>
    </div>
  );
}
