import content from "../content.json";
import { Cards, Section } from "../ui.jsx";

export default function About() {
  const { about } = content;
  return (
    <>
      <Section title={about.title}>
        <div className="prose">{about.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
      </Section>
      <Section title="What we care about" tint><Cards items={about.values} /></Section>
    </>
  );
}
