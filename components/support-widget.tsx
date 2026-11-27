"use client";

import { FormEvent, useState } from "react";
import { Headphones, Mail, Phone, Send, X } from "lucide-react";
import { useCustomerServicePhone } from "@/components/use-customer-service-phone";

type ChatMessage = { author: "agent" | "user"; text: string };

export function SupportWidget() {
  const { phone, email, displayPhone, error: phoneError, loading: phoneLoading } = useCustomerServicePhone();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"contact" | "chat">("contact");
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");
  const [sendingContact, setSendingContact] = useState(false);
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { author: "agent", text: "This quick-help chat is a demo and isn’t monitored. For a response from the delivery team, send a contact request." },
  ]);

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setContactError("");
    setContactSent(false);
    setSendingContact(true);
    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          tracking_id: formData.get("tracking"),
          message: formData.get("message"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We couldn't send your request.");
      setContactSent(true);
      form.reset();
    } catch (error) {
      setContactError(error instanceof Error ? error.message : "We couldn't send your request.");
    } finally {
      setSendingContact(false);
    }
  }

  function sendChat(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    setChatMessages((current) => [...current, { author: "user", text }]);
    setMessage("");
    window.setTimeout(() => {
      setChatMessages((current) => [
        ...current,
        {
          author: "agent",
          text: phone
            ? `This demo chat isn’t monitored. For help, call ${displayPhone} or send a request using the Contact us tab.`
            : "This demo chat isn’t monitored. Please send a request using the Contact us tab to reach the delivery team.",
        },
      ]);
    }, 650);
  }

  return (
    <>
      {open && (
        <section className="support-panel" aria-label="Customer support">
          <header className="support-header">
            <div><h3>We&apos;re here to help</h3><p>Send a message to the delivery team</p></div>
            <button type="button" className="icon-button" aria-label="Close support" onClick={() => setOpen(false)}><X size={17} /></button>
          </header>
          <div className="support-tabs">
            <button className={tab === "contact" ? "active" : ""} type="button" onClick={() => setTab("contact")}>Contact us</button>
            <button className={tab === "chat" ? "active" : ""} type="button" onClick={() => setTab("chat")}>Quick help</button>
          </div>
          <div className="support-body">
            {tab === "contact" ? (
              <>
                <div className="hotline-row">
                  <span className="hotline-icon"><Phone size={16} /></span>
                  <div>
                    <span>Call our delivery team</span>
                    {phone ? <a href={`tel:${phone}`}>{displayPhone}</a> : <strong>{phoneLoading ? "Loading number…" : phoneError || "Phone number not set yet."}</strong>}
                  </div>
                </div>
                {email && (
                  <div className="hotline-row" style={{ marginTop: 8 }}>
                    <span className="hotline-icon"><Mail size={16} /></span>
                    <div><span>Email our delivery team</span><a href={`mailto:${email}`}>{email}</a></div>
                  </div>
                )}
                <p className="support-note">Monday–Friday, 8am–8pm ET. Send a note and our delivery team will follow up.</p>
                <form className="support-form" onSubmit={submitContact} style={{ marginTop: 14 }}>
                  <input required name="name" placeholder="Your name" aria-label="Your name" />
                  <input required name="email" type="email" placeholder="Email address" aria-label="Email address" />
                  <input required name="tracking" placeholder="Tracking number" aria-label="Tracking number" />
                  <textarea required name="message" placeholder="How can we help?" aria-label="How can we help?" />
                  <button type="submit" className="primary-button" disabled={sendingContact}>{sendingContact ? "Sending…" : "Send a request"} <Send size={13} /></button>
                  {contactSent && <div className="support-success" role="status">Your request is with our delivery team. We&apos;ll be in touch by email.</div>}
                  {contactError && <div className="form-error" role="alert">{contactError}</div>}
                </form>
              </>
            ) : (
              <>
                <div className="chat-messages" aria-live="polite">
                  {chatMessages.map((chatMessage, index) => <div key={`${index}-${chatMessage.author}`} className={`chat-message ${chatMessage.author === "user" ? "user" : ""}`}>{chatMessage.text}</div>)}
                </div>
                <form className="chat-form" onSubmit={sendChat}>
                  <input value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Chat message" placeholder="Write a message…" />
                  <button type="submit" aria-label="Send chat message"><Send size={14} /></button>
                </form>
              </>
            )}
          </div>
        </section>
      )}
      <button className="support-fab" type="button" aria-label={open ? "Close support" : "Open customer support"} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={21} /> : <Headphones size={22} />}
      </button>
    </>
  );
}
