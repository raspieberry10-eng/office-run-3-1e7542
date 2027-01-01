import { useState } from "react";

export function Section({ title, lead, children, tint }) {
  return (
    <section className={tint ? "band tint" : "band"}>
      <div className="wrap">
        {title && <h2>{title}</h2>}
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function Cards({ items }) {
  return (
    <div className="grid">
      {items.map((item, i) => (
        <article className="card" key={i}>
          <div className="icon">{item.icon}</div>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </article>
      ))}
    </div>
  );
}

export function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map((item, i) => (
        <div key={i} className={open === i ? "item open" : "item"}>
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{item.q}</button>
          {open === i && <p>{item.a}</p>}
        </div>
      ))}
    </div>
  );
}

// one field of a form, described by the project's data design
export function Field({ field, lists, value }) {
  const props = { name: field.name, required: field.required, defaultValue: value || "" };
  let input;
  if (field.type === "choice" || field.type === "ref") {
    const options = field.type === "choice" ? field.options : (lists[field.from] || []).map((r) => r.data.name);
    input = (
      <select {...props}>
        <option value="">Choose...</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    );
  } else if (field.type === "textarea") {
    input = <textarea {...props} />;
  } else {
    input = <input {...props} type={field.type} />;
  }
  return <label>{field.label}{input}</label>;
}
