import { useState } from "react";
import content from "../content.json";
import config from "../config.json";
import { address, send } from "../api.js";
import { Section } from "../ui.jsx";

export default function Contact({ main }) {
  const [note, setNote] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = event.target;
    setNote("Sending...");
    try {
      await send(address("submit"), Object.fromEntries(new FormData(form)));
      form.reset();
      setNote("Thank you, we received it.");
    } catch (error) {
      setNote(error.message);
    }
  }
  return (
    <Section title={content.contact.title} lead={content.contact.text}>
      {config.mode === "shop" ? (
        <form className="panel narrow" onSubmit={submit}>
          <label>Your name<input name="name" required /></label>
          <label>Phone<input name="phone" type="tel" required /></label>
          <label>Email (for a confirmation)<input name="email" type="email" /></label>
          <label>Message<textarea name="message" required /></label>
          <button className="button">Send</button>
          <p className="note" role="status">{note}</p>
        </form>
      ) : main ? (
        <p className="center"><a className="button" href={`#/${main[0]}`}>{main[1]}</a></p>
      ) : null}
    </Section>
  );
}
