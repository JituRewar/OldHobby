'use client';

import { useState } from 'react';
import { seedSampleOrder } from './actions';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function SeedOrderButton() {
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    await seedSampleOrder();
    setLoading(false);
  };

  return (
    <Button onClick={handleSeed} variant="outline" disabled={loading} className="text-xs">
      <Plus className="mr-1.5 h-3.5 w-3.5" /> {loading ? 'Seeding...' : 'Seed Sample Order (Testing)'}
    </Button>
  );
}
