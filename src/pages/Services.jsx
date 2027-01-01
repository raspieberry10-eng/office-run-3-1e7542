import content from "../content.json";
import { Cards, Section } from "../ui.jsx";

export default function Services({ main }) {
  return (
    <Section title="What we offer" lead={content.tagline}>
      <Cards items={content.services} />
      {main && <p className="center"><a className="button" href={`#/${main[0]}`}>{main[1]}</a></p>}
    </Section>
  );
}
