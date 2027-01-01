import { useState } from "react";
import { address, send } from "../api.js";
import { Field, Section } from "../ui.jsx";
import Login from "./Login.jsx";

const pad = (n) => String(n).padStart(2, "0");

function Calendar({ rows, field }) {
  const [month, setMonth] = useState(() => new Date());
  const [picked, setPicked] = useState("");
  const year = month.getFullYear(), m = month.getMonth();
  const active = rows.filter((r) => r.status !== "cancelled" && r.data[field]);
  const blanks = (new Date(year, m, 1).getDay() + 6) % 7;
  const days = new Date(year, m + 1, 0).getDate();
  const found = active.filter((r) => r.data[field] === picked)
    .sort((a, b) => String(a.data.time).localeCompare(String(b.data.time)));
  return (
    <div className="panel">
      <div className="calhead">
        <button className="mini" onClick={() => setMonth(new Date(year, m - 1, 1))}>&lt;</button>
        <strong>{month.toLocaleString([], { month: "long", year: "numeric" })}</strong>
        <button className="mini" onClick={() => setMonth(new Date(year, m + 1, 1))}>&gt;</button>
      </div>
      <div className="cal">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <b key={d}>{d}</b>)}
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const date = `${year}-${pad(m + 1)}-${pad(i + 1)}`;
          const count = active.filter((r) => r.data[field] === date).length;
          return (
            <button key={date} className={count ? "day busy" : "day"} onClick={() => setPicked(date)}>
              {i + 1}{count > 0 && <small>{count} booked</small>}
            </button>
          );
        })}
      </div>
      {picked && (
        <>
          <h3>On {picked}</h3>
          {found.map((r) => <p key={r.id}>{Object.values(r.data).join(" | ")}</p>)}
          {!found.length && <p>Nothing on this day.</p>}
        </>
      )}
    </div>
  );
}

export default function Admin() {
  const [data, setData] = useState(null);
  const [password, setPassword] = useState("");
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState({});

  async function call(change, secret = password) {
    try {
      setData(await send(address("apimanage"), { password: secret, ...change }));
      setPassword(secret);
      setNote("");
      return true;
    } catch (error) {
      setNote(error.message);
      return false;
    }
  }
  if (!data) return <Login onPassword={(p) => call({}, p)} note={note} />;

  async function save(event, collection) {
    event.preventDefault();
    const form = event.target;
    const ok = await call({ action: "save", collection, id: editing[collection]?.id, data: Object.fromEntries(new FormData(form)) });
    if (ok) {
      form.reset();
      setEditing((e) => ({ ...e, [collection]: undefined }));
    }
  }

  return (
    <Section title="Admin panel">
      <p className="note" role="status">{note}</p>
      <div className="grid stats">
        {data.collections.map((c) => (
          <article className="card" key={c.name}><h3>{data.records[c.name].length}</h3><p>{c.label}</p></article>
        ))}
      </div>
      {data.collections.map((c) => {
        const dated = c.kind === "request" && c.fields.find((f) => f.type === "date");
        const row = editing[c.name];
        return (
          <div key={c.name}>
            <h2>{c.label}</h2>
            {dated && <Calendar rows={data.records[c.name]} field={dated.name} />}
            <div className="rows">
              {data.records[c.name].map((r) => (
                <div className="row" key={r.id}>
                  <div>
                    {c.kind === "request" && <small>{new Date(r.created).toLocaleString()}</small>}
                    {c.fields.map((f) => r.data[f.name] && <div key={f.name}><b>{f.label}:</b> {r.data[f.name]}</div>)}
                  </div>
                  <div className="rowactions">
                    {c.kind === "request" ? (
                      <select value={r.status} onChange={(e) => call({ action: "status", collection: c.name, id: r.id, status: e.target.value })}>
                        {["new", "confirmed", "done", "cancelled"].map((s) => <option key={s}>{s}</option>)}
                      </select>
                    ) : (
                      <button className="mini" onClick={() => setEditing((e) => ({ ...e, [c.name]: r }))}>Edit</button>
                    )}
                    <button className="mini" onClick={() => window.confirm("Delete this?") && call({ action: "delete", collection: c.name, id: r.id })}>Delete</button>
                  </div>
                </div>
              ))}
              {!data.records[c.name].length && <p>Nothing yet.</p>}
            </div>
            {c.kind === "catalog" && (
              <form className="panel narrow" key={row?.id || "new"} onSubmit={(e) => save(e, c.name)}>
                {c.fields.map((f) => <Field key={f.name} field={f} lists={data.records} value={row?.data[f.name]} />)}
                <button className="button">{row ? "Save changes" : "Add"}</button>
              </form>
            )}
          </div>
        );
      })}
    </Section>
  );
}
