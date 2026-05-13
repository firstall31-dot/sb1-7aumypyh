'use client';

import { AppShell } from '@/components/app-shell';
import { DashboardPage } from '@/components/dashboard-page';

export default function Dashboard() {
  return (
    <AppShell>
      <DashboardPage />
    </AppShell>
  );
}
