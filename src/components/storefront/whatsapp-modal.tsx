'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { formatPrice } from '@/lib/utils';
import { X } from 'lucide-react';

interface WhatsappModalProps {
  isOpen: boolean;
  onClose: () => void;
  quantity?: number;
  product: {
    title: string;
    sku: string;
    price: number;
    description: string;
    imageUrl?: string;
  };
}

export function WhatsappModal({
  isOpen,
  onClose,
  quantity = 1,
  product,
}: WhatsappModalProps) {
  const [specialRequirement, setSpecialRequirement] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen || !mounted) return null;

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919624834116';
  const displayPrice = formatPrice(product.price);

  // Clean and format description for WhatsApp (limit length for clean message)
  const cleanDescription = product.description
    ? product.description.split('\n')[0].slice(0, 120) + (product.description.length > 120 ? '...' : '')
    : 'No specs provided';

  // Construct message template
  const buildMessage = () => {
    let msg = `*OldHobby Product Inquiry* 🛍️\n\n`;
    msg += `*Product Name:* ${product.title}\n`;
    msg += `*SKU:* ${product.sku}\n`;
    msg += `*Price:* ${displayPrice}\n`;
    msg += `*Quantity:* ${quantity}\n`;
    msg += `*Specs/Details:* ${cleanDescription}\n`;

    if (specialRequirement.trim()) {
      msg += `\n*Special Requirement:*\n${specialRequirement.trim()}`;
    }

    return msg;
  };

  const handleSend = () => {
    const message = buildMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md font-body animate-in fade-in duration-200">
      <div 
        className="bg-[#FAF9F6] border border-primary/10 w-full max-w-lg shadow-2xl p-6 rounded-3xl relative animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-primary/60 hover:text-accent hover:bg-primary/5 rounded-full transition-all"
          title="Close Inquiry"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <h3 id="modal-title" className="font-display text-2xl text-primary font-normal italic mb-1">
            Inquire via WhatsApp
          </h3>
          <p className="text-xs text-secondary font-medium tracking-wide uppercase">
            Let us know any custom adjustments or requests
          </p>
        </div>

        {/* Product Card Preview inside Modal */}
        <div className="flex gap-4 p-3 bg-white border border-primary/5 rounded-2xl mb-5">
          {product.imageUrl && (
            <div className="relative h-20 w-16 bg-[#F8F7F5] rounded-xl overflow-hidden shrink-0 border border-black/5">
              <Image 
                src={product.imageUrl} 
                alt={product.title} 
                fill 
                className="object-cover"
                sizes="64px"
              />
            </div>
          )}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <h4 className="font-serif font-extrabold text-primary text-[15px] truncate mb-0.5">
              {product.title}
            </h4>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-secondary font-semibold">
              <span>SKU: {product.sku}</span>
              <span>•</span>
              <span>Qty: {quantity}</span>
            </div>
            <p className="font-extrabold text-accent text-sm mt-1">
              {displayPrice}
            </p>
          </div>
        </div>

        {/* Special Requirements Input */}
        <div className="space-y-2 mb-6">
          <label 
            htmlFor="special-req" 
            className="block text-xs font-bold uppercase tracking-wider text-primary"
          >
            Special Requirements (Optional)
          </label>
          <textarea
            id="special-req"
            rows={3}
            className="w-full rounded-2xl border border-primary/10 bg-white p-3.5 text-sm outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-all resize-none placeholder:text-primary/30 text-primary"
            placeholder="e.g. Can I get custom sizing? What's the shipping timeline? Gift message?"
            value={specialRequirement}
            onChange={(e) => setSpecialRequirement(e.target.value)}
          />
        </div>

        {/* Message Preview Box */}
        <div className="space-y-2 mb-6">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-secondary">
            Message Preview
          </span>
          <div className="w-full bg-[#EAE8E2]/40 rounded-2xl border border-primary/5 p-4 text-[12px] text-secondary font-mono whitespace-pre-wrap leading-relaxed max-h-[140px] overflow-y-auto">
            {buildMessage()}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 text-xs font-bold text-primary hover:bg-primary/5 rounded-full border border-primary/10 transition-all active:scale-98"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSend}
            className="flex-[2] py-3 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-500 rounded-full shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.324 5.328 0 11.859 0c3.161.001 6.136 1.233 8.375 3.474 2.238 2.24 3.467 5.218 3.465 8.385-.005 6.537-5.33 11.861-11.86 11.861-2.008-.002-3.98-.512-5.727-1.483L0 24zm6.59-4.817c1.662.986 3.298 1.503 5.267 1.505 5.512 0 9.997-4.482 10.001-9.994.002-2.67-1.037-5.18-2.929-7.073-1.892-1.893-4.407-2.934-7.078-2.936-5.522 0-10.007 4.48-10.01 9.993-.001 2.012.528 3.659 1.547 5.234l-.994 3.633 3.798-.996zM17.91 14.184c-.302-.15-1.785-.882-2.062-.982-.277-.1-.478-.15-.68.15-.202.3-.777.982-.953 1.185-.175.203-.35.228-.652.077-.302-.15-1.275-.47-2.427-1.498-.897-.8-1.502-1.787-1.678-2.088-.175-.302-.018-.465.133-.615.136-.135.302-.35.453-.526.15-.177.202-.302.302-.503.101-.202.051-.377-.025-.527-.076-.15-.68-1.637-.932-2.24-.246-.593-.497-.513-.68-.522-.176-.008-.378-.01-.579-.01-.202 0-.528.075-.805.376-.277.302-1.057 1.033-1.057 2.52s1.082 2.92 1.233 3.122c.15.201 2.13 3.253 5.16 4.561.72.311 1.282.497 1.721.637.723.23 1.38.197 1.901.12.58-.087 1.786-.73 2.038-1.436.252-.703.252-1.306.176-1.437-.075-.132-.277-.207-.58-.357z"/>
            </svg>
            Send on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
