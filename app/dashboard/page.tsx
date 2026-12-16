import type { Metadata } from 'next'
import Dashboard from '@/components/dashboard/Dashboard'

export const metadata: Metadata = {
  title: 'Demandes',
  robots: { index: false, follow: false },
}

export default function PageDashboard() {
  return <Dashboard />
}
