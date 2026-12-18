"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <section className="newsletter-section site-container">
      <div className="newsletter-card">
        <div className="newsletter-copy">
          <span className="eyebrow">A LITTLE FRESHNESS IN YOUR INBOX</span>
          <h2>Fresh deals, delivered to <span>you.</span></h2>
          <p>Subscribe for weekly offers, seasonal picks and grocery inspiration.</p>
        </div>
        <form className="newsletter-form" onSubmit={subscribe}>
          {subscribed ? (
            <div className="subscribe-success"><Icon name="check" /> Thanks for subscribing!</div>
          ) : (
            <>
              <div className="newsletter-input">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                />
                <button type="submit">Subscribe <Icon name="arrow" size={17} /></button>
              </div>
              <small>We respect your inbox. Unsubscribe anytime.</small>
            </>
          )}
        </form>
        <span className="newsletter-decoration">✳</span>
      </div>
    </section>
  );
}