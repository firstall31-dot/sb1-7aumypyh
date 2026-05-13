'use client';

import { AppShell } from '@/components/app-shell';
import { PromptsPage } from '@/components/prompts-page';

export default function Prompts() {
  return (
    <AppShell>
      <PromptsPage />
    </AppShell>
  );
}
