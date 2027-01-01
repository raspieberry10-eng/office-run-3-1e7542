import config from "./config.json";

export const address = (path) => `${config.api}/${path}/${config.slug}`;

export async function send(url, data) {
  const reply = await fetch(url, { method: "POST", body: JSON.stringify(data) });
  const text = await reply.text();
  let answer = {};
  try { answer = JSON.parse(text); } catch { /* a plain "ok" */ }
  if (!reply.ok) throw new Error(answer.error || (reply.status === 401 ? "Wrong password." : "That did not work. Please try again."));
  return answer;
}

export async function get(url) {
  const reply = await fetch(url);
  if (!reply.ok) throw new Error("This could not be loaded. Please try again.");
  return reply.json();
}
