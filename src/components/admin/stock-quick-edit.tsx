'use client';

import { useState } from 'react';
import { updateStock, toggleProductStatus } from '@/app/admin/products/actions';
import { Check, Edit2, X } from 'lucide-react';

interface StockQuickEditProps {
  productId: string;
  initialStock: number;
  initialStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
}

export function StockQuickEdit({ productId, initialStock, initialStatus }: StockQuickEditProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [stock, setStock] = useState(initialStock);
  const [loading, setLoading] = useState(false);

  const handleSaveStock = async () => {
    if (stock < 0) return;
    setLoading(true);
    const res = await updateStock(productId, stock);
    setLoading(false);
    if (res.success) {
      setIsEditing(false);
    }
  };

  const handleStatusToggle = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    setLoading(true);
    await toggleProductStatus(productId, newStatus);
    setLoading(false);
  };

  return (
    <div className="flex items-center gap-2">
      {isEditing ? (
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
            className="w-16 rounded border border-input bg-background px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          <button
            type="button"
            onClick={handleSaveStock}
            disabled={loading}
            className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            title="Save Stock"
          >
            <Check className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsEditing(false)}
            className="p-1 rounded bg-muted text-muted-foreground hover:bg-accent transition-colors"
            title="Cancel"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5 group">
          <span className={`font-semibold text-sm ${stock <= 5 ? 'text-amber-600' : 'text-foreground'}`}>
            {stock}
          </span>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground transition-opacity"
            title="Quick edit stock"
          >
            <Edit2 className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Quick Status Dropdown Selector */}
      <select
        defaultValue={initialStatus}
        onChange={handleStatusToggle}
        disabled={loading}
        className="rounded border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground focus-visible:outline-none"
      >
        <option value="PUBLISHED">Published</option>
        <option value="DRAFT">Draft</option>
        <option value="ARCHIVED">Archived</option>
      </select>
    </div>
  );
}
