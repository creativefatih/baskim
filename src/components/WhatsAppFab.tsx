import React from 'react';
import { MessageCircle } from 'lucide-react';

export const WhatsAppFab: React.FC = () => {
  return (
    <a
      href="https://wa.me/905342210567"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Hızlı Destek"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-success text-on-success font-body text-label-lg shadow-lg hover:scale-105 transition-transform duration-150"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-on-success opacity-60" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-on-success" />
      </span>
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp Hızlı Destek</span>
    </a>
  );
};
