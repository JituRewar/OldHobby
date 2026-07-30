'use client';

import { useState, useRef } from 'react';
import { createCategory, deleteCategory, updateCategory } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FolderPlus, Trash2, Tag, CheckCircle2, AlertCircle, RefreshCw, Upload, Edit3, X, Eye } from 'lucide-react';
import Image from 'next/image';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  posterUrl?: string | null;
  showInShopByFit: boolean;
  _count?: { products: number };
}

export function CategoryManagerClient({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [name, setName] = useState('');
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [showInShopByFit, setShowInShopByFit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit category states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPosterUrl, setEditPosterUrl] = useState<string | null>(null);
  const [editShowInShopByFit, setEditShowInShopByFit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isEdit = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        if (isEdit) {
          setEditPosterUrl(data.url);
        } else {
          setPosterUrl(data.url);
        }
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to upload category poster.' });
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Error uploading poster file.' });
    } finally {
      setUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setMessage(null);

    const res = await createCategory(name, posterUrl, showInShopByFit);
    setLoading(false);

    if (res.success && res.category) {
      setCategories([...categories, { ...res.category, _count: { products: 0 } }].sort((a, b) => a.name.localeCompare(b.name)));
      setName('');
      setPosterUrl(null);
      setShowInShopByFit(false);
      setMessage({ type: 'success', text: `Category "${res.category.name}" created successfully!` });
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to create category.' });
    }
  };

  const handleStartEdit = (cat: CategoryItem) => {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditPosterUrl(cat.posterUrl || null);
    setEditShowInShopByFit(cat.showInShopByFit);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditPosterUrl(null);
    setEditShowInShopByFit(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editName.trim()) return;

    setLoading(true);
    setMessage(null);

    const res = await updateCategory(editingId, {
      name: editName,
      posterUrl: editPosterUrl,
      showInShopByFit: editShowInShopByFit,
    });
    setLoading(false);

    if (res.success && res.category) {
      setCategories(
        categories
          .map((c) => (c.id === editingId ? { ...c, ...res.category } : c))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      handleCancelEdit();
      setMessage({ type: 'success', text: `Category "${res.category.name}" updated successfully!` });
    } else {
      setMessage({ type: 'error', text: res.error || 'Failed to update category.' });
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

  // Get count of currently featured fits
  const featuredCount = categories.filter((c) => c.showInShopByFit).length;

  return (
    <div className="space-y-8 font-satoshi max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-serif font-black tracking-tight text-foreground flex items-center gap-3">
          <Tag className="h-8 w-8 text-[#D97706]" /> Categories Management
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Add, edit, and configure category poster images for the storefront homepage &apos;Shop by Fit&apos; section.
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

      {/* Edit Category Overlay / Inline Card */}
      {editingId && (
        <Card className="border-amber-200 shadow-md bg-amber-50/20 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold text-foreground flex items-center gap-2">
              <Edit3 className="h-5 w-5 text-[#D97706]" /> Edit Category Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground">Category Name *</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <input
                      type="checkbox"
                      id="editShowInShopByFit"
                      checked={editShowInShopByFit}
                      onChange={(e) => setEditShowInShopByFit(e.target.checked)}
                      className="rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706] h-4 w-4"
                    />
                    <label htmlFor="editShowInShopByFit" className="text-xs font-bold text-foreground cursor-pointer flex items-center gap-1.5">
                      <Eye className="h-4 w-4 text-[#D97706]" /> Show in &apos;Shop by Fit&apos; on Homepage (Featured: {featuredCount}/3)
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground block">Category Poster Image</label>
                  
                  {editPosterUrl ? (
                    <div className="relative aspect-[3/2] w-full rounded-xl overflow-hidden border border-border group bg-slate-50">
                      <Image src={editPosterUrl} alt="Poster preview" fill className="object-cover" sizes="(max-width: 768px) 100vw, 300px" />
                      <button
                        type="button"
                        onClick={() => setEditPosterUrl(null)}
                        className="absolute top-2 right-2 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="aspect-[3/2] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center p-3 text-center bg-slate-50/50">
                      <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                      <p className="text-[10px] text-muted-foreground mb-2">JPG, PNG up to 5MB</p>
                      
                      <input
                        type="file"
                        ref={editFileInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, true)}
                        disabled={uploading}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-[10px] h-7 px-3"
                        onClick={() => editFileInputRef.current?.click()}
                        disabled={uploading}
                      >
                        {uploading ? 'Uploading...' : 'Upload Poster'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-slate-200">
                <Button type="button" variant="ghost" className="rounded-xl text-xs font-bold px-4" onClick={handleCancelEdit}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading} className="rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-5 shadow-sm">
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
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
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Category Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Graphic Tees, Heavyweight Crewnecks..."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
                    required
                  />
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <input
                    type="checkbox"
                    id="showInShopByFit"
                    checked={showInShopByFit}
                    onChange={(e) => setShowInShopByFit(e.target.checked)}
                    className="rounded border-[#CBD5E1] text-[#D97706] focus:ring-[#D97706] h-4 w-4"
                  />
                  <label htmlFor="showInShopByFit" className="text-xs font-bold text-foreground cursor-pointer flex items-center gap-1.5">
                    <Eye className="h-4 w-4 text-[#D97706]" /> Show in &apos;Shop by Fit&apos; on Homepage (Featured: {featuredCount}/3)
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground block">Category Poster Image</label>
                
                {posterUrl ? (
                  <div className="relative aspect-[3/2] w-full rounded-xl overflow-hidden border border-border group bg-slate-50">
                    <Image src={posterUrl} alt="Poster preview" fill className="object-cover" sizes="(max-width: 768px) 100vw, 300px" />
                    <button
                      type="button"
                      onClick={() => setPosterUrl(null)}
                      className="absolute top-2 right-2 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="aspect-[3/2] w-full border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center p-3 text-center bg-slate-50/50">
                    <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                    <p className="text-[10px] text-muted-foreground mb-2">JPG, PNG up to 5MB</p>
                    
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, false)}
                      disabled={uploading}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-[10px] h-7 px-3"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? 'Uploading...' : 'Upload Poster'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-6 shadow-sm shrink-0"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin mr-2" /> : <FolderPlus className="h-4 w-4 mr-2" />}
                Create Category
              </Button>
            </div>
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
              <div key={cat.id} className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-[#FAF9F6] transition-colors gap-4">
                <div className="flex items-start gap-4">
                  {cat.posterUrl ? (
                    <div className="relative aspect-[3/2] w-16 h-12 rounded-lg overflow-hidden border border-border shrink-0 bg-slate-100">
                      <Image src={cat.posterUrl} alt={cat.name} fill className="object-cover" sizes="80px" />
                    </div>
                  ) : (
                    <div className="aspect-[3/2] w-16 h-12 rounded-lg border-2 border-dashed border-border shrink-0 flex items-center justify-center bg-slate-50 text-[10px] text-muted-foreground font-medium">
                      No Img
                    </div>
                  )}

                  <div>
                    <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                      <Tag className="h-4 w-4 text-[#D97706]" /> {cat.name}
                      {cat.showInShopByFit && (
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-[9px] font-black text-amber-700 border border-amber-200">
                          Shop by Fit (Home)
                        </span>
                      )}
                    </h4>
                    <p className="text-[11px] font-mono text-muted-foreground mt-0.5">
                      Slug: <span className="text-[#D97706] font-semibold">{cat.slug}</span> · {cat._count?.products || 0} Products
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartEdit(cat)}
                    className="rounded-full text-xs font-bold text-foreground hover:bg-slate-100 border-border"
                  >
                    <Edit3 className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(cat.id, cat.name)}
                    disabled={deletingId === cat.id}
                    className="rounded-full text-xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 border-rose-200"
                  >
                    {deletingId === cat.id ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    <span className="ml-1.5">Delete</span>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
