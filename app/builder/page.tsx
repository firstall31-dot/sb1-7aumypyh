'use client';

import { AppShell } from '@/components/app-shell';
import { BuilderPage } from '@/components/builder-page';

export default function Builder() {
  return (
    <AppShell>
      <BuilderPage />
    </AppShell>
  );
}
