import { useState } from "react";
import { Section } from "../ui.jsx";

export default function Login({ onPassword, note }) {
  const [password, setPassword] = useState("");
  return (
    <Section title="Admin panel">
      <form className="panel narrow" onSubmit={(e) => { e.preventDefault(); onPassword(password); }}>
        <label>Admin password<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="button">Sign in</button>
        <p className="note" role="status">{note}</p>
      </form>
    </Section>
  );
}
