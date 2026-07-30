'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteProduct } from './actions';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

export default function ProductTableActions({ productId, productTitle }: { productId: string; productTitle: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete/archive "${productTitle}"?`)) return;

    setLoading(true);
    try {
      const res = await deleteProduct(productId);
      if (res?.success) {
        if (res.archived) {
          alert('Product has order history, so it was archived instead of deleted.');
        }
        router.refresh();
      } else {
        alert(res?.error || 'Failed to delete product.');
      }
    } catch (err: any) {
      alert(err?.message || 'An error occurred during deletion.');
    } finally {
      setLoading(false);
    }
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
