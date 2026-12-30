import React, { useState, useEffect } from 'react';
import { ChevronUp, MessageCircle } from 'lucide-react';

export default function FloatingButtons() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowTop(window.scrollY > 400);
    const el = document.getElementById('app-scroll');
    if (el) el.addEventListener('scroll', handleScroll);
    else window.addEventListener('scroll', handleScroll);
    return () => {
      if (el) el.removeEventListener('scroll', handleScroll);
      else window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    const el = document.getElementById('app-scroll');
    if (el) el.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919140473977?text=Hello%2C%20I%20want%20to%20enquire%20about%20your%20products."
        target="_blank"
        rel="noopener noreferrer"
        className="fab fab-whatsapp"
        aria-label="WhatsApp Support"
        title="Chat on WhatsApp"
        style={{ bottom: 'calc(var(--bottom-nav-height) + 1rem)' }}
      >
        <MessageCircle size={24} />
      </a>

      {/* Back to top FAB */}
      {showTop && (
        <button
          className="fab fab-top"
          onClick={scrollToTop}
          aria-label="Back to top"
          style={{ bottom: 'calc(var(--bottom-nav-height) + 4.5rem)' }}
        >
          <ChevronUp size={22} />
        </button>
      )}
    </>
  );
}
