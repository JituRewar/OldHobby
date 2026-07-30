'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createProduct, updateProduct } from '../actions';
import { ImageUploader } from '@/components/admin/image-uploader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, Save, Sparkles } from 'lucide-react';
import Link from 'next/link';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

interface ProductFormClientProps {
  categories: CategoryItem[];
  initialData?: {
    id: string;
    title: string;
    description: string;
    basePrice: number;
    discountPrice?: number | null;
    sku: string;
    stockQuantity: number;
    categoryId: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    isFeatured: boolean;
    images: { url: string; altText?: string | null; displayOrder: number }[];
  };
}

export default function ProductFormClient({ categories, initialData }: ProductFormClientProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [basePrice, setBasePrice] = useState(initialData?.basePrice ? String(initialData.basePrice) : '');
  const [discountPrice, setDiscountPrice] = useState(
    initialData?.discountPrice ? String(initialData.discountPrice) : ''
  );
  const [sku, setSku] = useState(initialData?.sku || '');
  const [stockQuantity, setStockQuantity] = useState(
    initialData?.stockQuantity !== undefined ? String(initialData.stockQuantity) : '1'
  );
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || (categories[0]?.id || ''));
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>(
    initialData?.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT'
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [images, setImages] = useState<{ url: string; altText?: string | null; displayOrder: number }[]>(
    initialData?.images || [
      {
        url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=800&auto=format&fit=crop',
        altText: 'Vintage Camera',
        displayOrder: 0,
      },
    ]
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (images.length === 0) {
      setError('At least one product image is required.');
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('basePrice', basePrice);
    if (discountPrice) formData.append('discountPrice', discountPrice);
    formData.append('sku', sku);
    formData.append('stockQuantity', stockQuantity);
    formData.append('categoryId', categoryId);
    formData.append('status', status);
    formData.append('isFeatured', String(isFeatured));
    formData.append('images', JSON.stringify(images));

    let res;
    if (initialData?.id) {
      res = await updateProduct(initialData.id, formData);
    } else {
      res = await createProduct(formData);
    }

    setLoading(false);

    if (!res.success) {
      setError(res.error || 'An error occurred while saving.');
    } else {
      router.push('/admin/products');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive font-medium border border-destructive/20">
          {error}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details (2 cols) */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>General Information</CardTitle>
              <CardDescription>Title, description, and primary listing details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Product Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 1970 Leica M4 35mm Rangefinder Camera"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Description *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Detailed specs, item condition, vintage history..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Inventory */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing & Inventory</CardTitle>
              <CardDescription>Base price, discount price, SKU, and stock control</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Base Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="299.99"
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Discount Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Optional sale price"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">SKU Code *</label>
                <input
                  type="text"
                  required
                  placeholder="CAM-LEICA-1970"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Stock Quantity *</label>
                <input
                  type="number"
                  min="0"
                  required
                  placeholder="10"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          {/* Image Uploader */}
          <Card>
            <CardHeader>
              <CardTitle>Product Imagery</CardTitle>
              <CardDescription>Upload or attach high-resolution product photos</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUploader initialImages={images} onChange={setImages} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Controls (1 col) */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status & Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Visibility Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'DRAFT' | 'PUBLISHED')}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="DRAFT">Draft (Hidden from storefront)</option>
                  <option value="PUBLISHED">Published (Live on store)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Category *</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-border">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded border-input text-primary focus:ring-ring h-4 w-4"
                />
                <label htmlFor="isFeatured" className="text-sm font-medium text-foreground flex items-center gap-1 cursor-pointer">
                  <Sparkles className="h-4 w-4 text-amber-500" /> Feature on Homepage Grid
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Action buttons */}
          <div className="space-y-3">
            <Button type="submit" className="w-full font-semibold" size="lg" disabled={loading}>
              <Save className="mr-2 h-4 w-4" />
              {loading ? 'Saving...' : initialData?.id ? 'Update Product' : 'Save Product'}
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/admin/products">
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Cancel
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
