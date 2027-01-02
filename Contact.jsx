import React, { useRef, useState } from "react";
import { ArrowUpRight, Send, Copy } from "lucide-react";
import AnimatedCard from "./AnimatedCard.jsx";

export function Contact({ github }) {
  const [settings, setSettings] = useState(null);
  React.useEffect(() => {
    const abort = new AbortController();
    fetch("./emailjs.json", { signal: abort.signal, cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!abort.signal.aborted) setSettings(data || {});
      })
      .catch(() => {
        if (!abort.signal.aborted) setSettings({});
      });
    return () => abort.abort();
  }, []);
  const { serviceId, templateId, publicKey } = settings || {};
  const configured = Boolean(serviceId && templateId && publicKey);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const last = useRef(0);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const name = fields.get("name").trim(),
      email = fields.get("email").trim(),
      message = fields.get("message").trim();
    if (fields.get("website")) return;
    if (!name || !message) {
      setStatus("Please enter your name and a message.");
      return;
    }
    if (!configured) {
      try {
        await navigator.clipboard.writeText(message);
        setStatus("Message copied. Nothing was sent.");
      } catch {
        form.elements.message.select();
        setStatus("Copy the selected message with your keyboard.");
      }
      return;
    }
    if (Date.now() - last.current < 5000) {
      setStatus("Please wait a few seconds before sending again.");
      return;
    }
    last.current = Date.now();
    setBusy(true);
    setStatus("Sending…");
    try {
      const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "omit",
          signal: AbortSignal.timeout(15000),
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            template_params: {
              name,
              email,
              message,
              reply_to: email,
              from_name: name,
              from_email: email,
            },
          }),
        },
      );
      if (!response.ok) {
        setStatus(
          response.status === 429
            ? "Too many requests. Please try again later."
            : "Message could not be sent. Your draft is still here.",
        );
        return;
      }
      form.reset();
      setStatus("Message sent. Check your inbox for a confirmation.");
    } catch {
      setStatus("Could not confirm delivery. Your draft is still here.");
    } finally {
      setBusy(false);
    }
  }
  if (!settings)
    return (
      <section id="Contact" aria-busy="true">
        <h2>Contact me</h2>
      </section>
    );
  return (
    <section id="Contact" className="contact">
      <div>
        <h2>Contact me</h2>
        <p>
          {configured
            ? "Have a project in mind? Send me a message and include an email where I can reply."
            : "For project ideas or questions, start a public conversation on GitHub. Please leave out private details."}
        </p>
        <a
          className="contact-link"
          href={github + "/hamza-portfolio/issues/new"}
        >
          Open a GitHub issue <ArrowUpRight size={17} />
        </a>
      </div>
      <AnimatedCard as="form" className="contact-card" onSubmit={submit} aria-label="Contact me">
        {configured && (
          <div className="fields">
            <label>
              Name
              <input
                name="name"
                autoComplete="name"
                placeholder="Your name"
                maxLength={90}
                required
                disabled={busy}
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                maxLength={254}
                required
                disabled={busy}
              />
            </label>
          </div>
        )}
        <input name="website" hidden tabIndex={-1} autoComplete="off" />
        <label>
          {configured ? "Message" : "Draft a public message"}
          <textarea
            name="message"
            placeholder="What would you like to discuss?"
            rows={4}
            required
            maxLength={3000}
            disabled={busy}
          />
        </label>
        <button type="submit" className="primary" disabled={busy}>
          {configured ? (
            <>
              <Send size={17} />
              {busy ? "Sending…" : "Send message"}
            </>
          ) : (
            <>
              <Copy size={17} />
              Copy message
            </>
          )}
        </button>
        <small role="status">
          {status ||
            (configured
              ? "I’ll send a confirmation to your email address."
              : "Copy your draft and paste it into a GitHub issue.")}
        </small>
      </AnimatedCard>
    </section>
  );
}
