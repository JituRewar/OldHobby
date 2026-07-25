'use client';

import { useState } from 'react';
import { deleteProduct } from './actions';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function ProductTableActions({ productId, productTitle }: { productId: string; productTitle: string }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete/archive "${productTitle}"?`)) return;

    setLoading(true);
    await deleteProduct(productId);
    setLoading(false);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-destructive hover:bg-destructive/10"
      title="Delete / Archive Product"
      disabled={loading}
      onClick={handleDelete}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
