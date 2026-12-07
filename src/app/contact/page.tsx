"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function ContactPage() {
  const { addContactMessage } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addContactMessage({
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim(),
    });
    setSubmitted(true);
    setName("");
    setPhone("");
    setMessage("");
  };

  return (
    <div className="container" style={{ padding: "28px 16px 56px", maxWidth: "1020px" }}>
      <h1 className="bn" style={{ margin: "0 0 6px", fontSize: "26px", fontWeight: 800 }}>
        যোগাযোগ করুন — Contact GigaMart BD
      </h1>
      <p style={{ margin: "0 0 24px", color: "#6b7280", fontSize: "14.5px" }}>
        Need help with an order, bulk corporate purchase, or product inquiry? Reach our Dhaka support team anytime.
      </p>

      <div className="checkout-grid">
        <div className="panel-card">
          <h2>Send Us a Message</h2>
          {submitted ? (
            <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: "18px", borderRadius: "10px", fontSize: "14.5px" }}>
              <div className="bn" style={{ marginBottom: "12px" }}>
                ধন্যবাদ! আপনার মেসেজ সফলভাবে গৃহীত হয়েছে। আমাদের কাস্টমার কেয়ার প্রতিনিধি দ্রুত আপনার সাথে যোগাযোগ করবেন।
              </div>
              <button type="button" className="btn-outline" onClick={() => setSubmitted(false)}>
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="cnt-name">Your Name *</label>
                <input
                  id="cnt-name"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="cnt-phone">Mobile Number *</label>
                <input
                  id="cnt-phone"
                  type="tel"
                  required
                  className="input-field"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="cnt-msg">Message / Order Inquiry *</label>
                <textarea
                  id="cnt-msg"
                  rows={4}
                  required
                  className="input-field"
                  placeholder="Tell us how we can help..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                <Send size={16} /> Send Message
              </button>
            </form>
          )}
        </div>

        <div className="panel-card" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <h2>Our Location</h2>
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <MapPin size={20} color="#f44e20" style={{ flexShrink: 0 }} />
            <div>
              <strong>Address</strong>
              <div style={{ fontSize: "13.5px", color: "#4b5563" }}>
                House # 6/14, Block # A, Lalmatia, Dhaka-1207, Bangladesh
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <Phone size={20} color="#0e7a40" style={{ flexShrink: 0 }} />
            <div>
              <strong>Contact</strong>
              <div style={{ fontSize: "13.5px", color: "#4b5563" }}>
                <a href="tel:+8801870699677" style={{ color: "#111827", fontWeight: 600 }}>
                  +88- 01870-699677
                </a>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <Mail size={20} color="#f44e20" style={{ flexShrink: 0 }} />
            <div>
              <strong>Email</strong>
              <div style={{ fontSize: "13.5px", color: "#4b5563" }}>
                <a href="mailto:info@gigadigitalagency.com" style={{ color: "#f85606", fontWeight: 600 }}>
                  info@gigadigitalagency.com
                </a>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
            <Clock size={20} color="#0e7a40" style={{ flexShrink: 0 }} />
            <div>
              <strong>Support Hours</strong>
              <div style={{ fontSize: "13.5px", color: "#4b5563" }}>
                Every Day: 9:00 AM – 11:00 PM (BST)
              </div>
            </div>
          </div>

          <a
            href="https://wa.me/8801870699677"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-green"
            style={{ marginTop: "6px" }}
          >
            <MessageCircle size={18} /> Chat on WhatsApp Now
          </a>
        </div>
      </div>
    </div>
  );
}
