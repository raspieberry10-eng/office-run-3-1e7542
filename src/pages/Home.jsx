import content from "../content.json";
import { Cards, Faq, Section } from "../ui.jsx";

// each design tells the story in its own order
const ORDER = {
  classic: ["highlights", "steps", "faq"],
  split: ["services", "steps", "highlights", "faq"],
  editorial: ["highlights", "faq", "steps"],
  bold: ["steps", "services", "faq"],
  soft: ["services", "highlights", "steps", "faq"],
};

export default function Home({ main }) {
  const { hero, notice, highlights, services, steps, faq, contact } = content;
  const look = content.look || "classic";
  const go = `#/${main ? main[0] : "contact"}`;
  const sections = {
    highlights: (tint) => <Section title="Why choose us" tint={tint}><Cards items={highlights} /></Section>,
    services: (tint) => (
      <Section title="What we offer" tint={tint}>
        <Cards items={services.slice(0, 3)} />
        <p className="center"><a className="button" href="#/services">See everything</a></p>
      </Section>
    ),
    steps: (tint) => (
      <Section title="How it works" tint={tint}>
        <ol className="steps">
          {steps.map((s, i) => <li key={i}><b>{i + 1}</b><h3>{s.title}</h3><p>{s.text}</p></li>)}
        </ol>
      </Section>
    ),
    faq: (tint) => <Section title="Common questions" tint={tint}><Faq items={faq} /></Section>,
  };
  return (
    <>
      {notice && <div className="notice">{notice}</div>}
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <span className="pill">{content.tagline}</span>
            <h1>{hero.title}</h1>
            <p>{hero.text}</p>
            <div className="actions">
              <a className="button light" href={go}>{hero.cta}</a>
              <a className="button ghost" href="#/services">See what we offer</a>
            </div>
          </div>
          {(look === "split" || look === "soft") && (
            <ul className="side">
              {services.slice(0, 3).map((s, i) => <li key={i}><span>{s.icon}</span><b>{s.title}</b></li>)}
            </ul>
          )}
        </div>
      </section>
      {(ORDER[look] || ORDER.classic).map((name, i) => <div key={name}>{sections[name](i % 2 === 1)}</div>)}
      <section className="cta">
        <div className="wrap">
          <h2>{contact.title}</h2>
          <p>{contact.text}</p>
          <a className="button light" href={go}>{hero.cta}</a>
        </div>
      </section>
    </>
  );
}
