import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { PatientAssistantLauncher } from '@/components/app/patient-assistant-launcher';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="min-w-0 overflow-x-clip">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>
            <PatientAssistantLauncher />
        </AppShell>
    );
}
