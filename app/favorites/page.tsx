'use client';

import { AppShell } from '@/components/app-shell';
import { FavoritesPage } from '@/components/favorites-page';

export default function Favorites() {
  return (
    <AppShell>
      <FavoritesPage />
    </AppShell>
  );
}
