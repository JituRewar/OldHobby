'use client';

import { useState } from 'react';
import { createCategory, deleteCategory } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FolderPlus, Trash2, Tag, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

export function CategoryManagerClient({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setMessage(null);

    const res = await createCategory(name);
    setLoading(false);

    if (res.success && res.category) {
      setCategories([...categories, { ...res.category, _count: { products: 0 } }]);
      setName('');
      setMessage({ type: 'success', text: `Category "${res.category.name}" created successfully!` });
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to create category.' });
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Are you sure you want to delete category "${catName}"?`)) return;

    setDeletingId(id);
    setMessage(null);

    const res = await deleteCategory(id);
    setDeletingId(null);

    if (res.success) {
      setCategories(categories.filter((c) => c.id !== id));
      setMessage({ type: 'success', text: `Category "${catName}" deleted.` });
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to delete category.' });
    }
  };

  return (
    <div className="space-y-8 font-satoshi max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-serif font-black tracking-tight text-foreground flex items-center gap-3">
          <Tag className="h-8 w-8 text-[#D97706]" /> Categories Management
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Add, view, and manage product categories. Admin categories sync live to the storefront catalog.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-bold ${
            message.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Create Category Card */}
      <Card className="border-[#E2E8F0] shadow-sm bg-white rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <FolderPlus className="h-5 w-5 text-[#D97706]" /> Add New Category
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Created categories appear under the catalog side menu and storefront curation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="e.g. Graphic Tees, Heavyweight Crewnecks..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              required
            />
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-6 shadow-sm shrink-0"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <FolderPlus className="h-4 w-4 mr-2" />}
              Create Category
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Category List */}
      <Card className="border-[#E2E8F0] shadow-sm bg-white rounded-2xl overflow-hidden">
        <CardHeader className="bg-[#FBF9F5] border-b border-[#E2E8F0]">
          <CardTitle className="text-base font-bold text-foreground">
            Active Categories ({categories.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#E2E8F0]">
          {categories.length === 0 ? (
            <p className="p-8 text-center text-xs text-muted-foreground font-medium">
              No categories created yet. Use the form above to add your first category.
            </p>
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="p-4 sm:px-6 flex items-center justify-between hover:bg-[#FAF9F6] transition-colors">
                <div>
                  <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                    <Tag className="h-4 w-4 text-[#D97706]" /> {cat.name}
                  </h4>
                  <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                    Slug: <span className="text-[#D97706] font-semibold">{cat.slug}</span> · {cat._count?.products || 0} Products
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(cat.id, cat.name)}
                  disabled={deletingId === cat.id}
                  className="rounded-full text-xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 border-rose-200"
                >
                  {deletingId === cat.id ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline ml-1.5">Delete</span>
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
