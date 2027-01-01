import { useEffect, useState } from "react";
import { address, get, send } from "../api.js";
import { Section } from "../ui.jsx";

const price = (p) => (p.price > 0 ? `Rs ${p.price}` : "Price on request");

export default function Shop() {
  const [products, setProducts] = useState(null);
  const [cart, setCart] = useState({});
  const [note, setNote] = useState("");
  useEffect(() => { get(address("products")).then(setProducts).catch((e) => setNote(e.message)); }, []);

  const change = (id, by) => setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(99, (c[id] || 0) + by)) }));
  const chosen = (products || []).filter((p) => cart[p.id] > 0);
  const total = chosen.reduce((sum, p) => sum + p.price * cart[p.id], 0);

  async function order(event) {
    event.preventDefault();
    const form = event.target;
    if (!chosen.length) return setNote("Add a product to the cart first.");
    const data = {
      ...Object.fromEntries(new FormData(form)),
      items: chosen.map((p) => `${cart[p.id]} x ${p.name}`).join(", ").slice(0, 2000),
      total: total ? `Rs ${total}` : "to be confirmed",
    };
    setNote("Sending...");
    try {
      await send(address("submit"), data);
      form.reset();
      setCart({});
      setNote("Thank you, your order was received.");
    } catch {
      setNote("Sorry, it could not be sent. Please try again.");
    }
  }

  return (
    <Section title="Shop">
      <div className="shop">
        <div className="grid">
          {!products && <p>Loading...</p>}
          {products && !products.length && <p>No products yet.</p>}
          {(products || []).map((p) => (
            <article className="card" key={p.id}>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <p className="price">{price(p)}</p>
              <button className="button small" onClick={() => change(p.id, 1)}>Add to cart</button>
            </article>
          ))}
        </div>
        <aside className="panel">
          <h3>Your cart</h3>
          {!chosen.length && <p>Your cart is empty.</p>}
          {chosen.map((p) => (
            <div className="line" key={p.id}>
              <span>{cart[p.id]} x {p.name}</span>
              <span>
                <button className="mini" onClick={() => change(p.id, -1)}>-</button>
                <button className="mini" onClick={() => change(p.id, 1)}>+</button>
              </span>
            </div>
          ))}
          {total > 0 && <p className="price">Total: Rs {total}</p>}
          <form onSubmit={order}>
            <label>Your name<input name="name" required maxLength={100} /></label>
            <label>Phone<input name="phone" type="tel" required maxLength={40} /></label>
            <label>Email (for a confirmation)<input name="email" type="email" maxLength={120} /></label>
            <label>Delivery address<textarea name="address" required maxLength={400} /></label>
            <button className="button">Place order</button>
            <p className="note" role="status">{note}</p>
          </form>
        </aside>
      </div>
    </Section>
  );
}
