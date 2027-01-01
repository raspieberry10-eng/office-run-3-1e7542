import { useState } from "react";
import { address, send } from "../api.js";
import { Section } from "../ui.jsx";
import Login from "./Login.jsx";

export default function ShopAdmin() {
  const [data, setData] = useState(null);
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const [word, setWord] = useState("");
  const [editing, setEditing] = useState(null);

  async function call(change, secret = password) {
    try {
      setData(await send(address("manage"), { password: secret, ...change }));
      setPassword(secret);
      setNote("");
      return true;
    } catch (error) {
      setNote(error.message);
      return false;
    }
  }
  if (!data) return <Login onPassword={(p) => call({}, p)} note={note} />;

  const orders = data.orders.map((o) => ({ ...o, fields: JSON.parse(o.data) }))
    .filter((o) => (o.status + " " + Object.values(o.fields).join(" ")).toLowerCase().includes(word.toLowerCase()));
  const stats = [["Orders", data.orders.length], ["New", data.orders.filter((o) => o.status === "new").length],
    ["Products", data.products.length]];

  async function save(event) {
    event.preventDefault();
    const form = event.target, fields = Object.fromEntries(new FormData(form));
    const ok = await call({ action: "saveProduct", id: editing?.id, name: fields.name,
      price: Number(fields.price) || 0, description: fields.description });
    if (ok) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <Section title="Admin panel">
      <p className="note" role="status">{note}</p>
      <div className="grid stats">
        {stats.map(([label, n]) => <article className="card" key={label}><h3>{n}</h3><p>{label}</p></article>)}
      </div>
      <h2>Orders</h2>
      <input placeholder="Search orders" value={word} onChange={(e) => setWord(e.target.value)} />
      <div className="rows">
        {orders.map((o) => (
          <div className="row" key={o.id}>
            <div>
              <small>{new Date(o.created).toLocaleString()}</small>
              {Object.entries(o.fields).map(([k, v]) => <div key={k}><b>{k}:</b> {String(v)}</div>)}
            </div>
            <div className="rowactions">
              <select value={o.status} onChange={(e) => call({ action: "status", id: o.id, status: e.target.value })}>
                {["new", "sent", "done"].map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="mini" onClick={() => window.confirm("Delete this order?") && call({ action: "deleteOrder", id: o.id })}>Delete</button>
            </div>
          </div>
        ))}
        {!orders.length && <p>No orders yet.</p>}
      </div>
      <h2>Products</h2>
      <div className="rows">
        {data.products.map((p) => (
          <div className="row" key={p.id}>
            <div>{p.name} - {p.price > 0 ? `Rs ${p.price}` : "price on request"}</div>
            <div className="rowactions">
              <button className="mini" onClick={() => setEditing(p)}>Edit</button>
              <button className="mini" onClick={() => window.confirm(`Delete ${p.name}?`) && call({ action: "deleteProduct", id: p.id })}>Delete</button>
            </div>
          </div>
        ))}
      </div>
      <form className="panel narrow" key={editing?.id || "new"} onSubmit={save}>
        <label>Product name<input name="name" required defaultValue={editing?.name || ""} /></label>
        <label>Price in Rs (0 = on request)<input name="price" type="number" min="0" defaultValue={editing?.price ?? ""} /></label>
        <label>Description<textarea name="description" defaultValue={editing?.description || ""} /></label>
        <button className="button">Save product</button>
      </form>
    </Section>
  );
}
