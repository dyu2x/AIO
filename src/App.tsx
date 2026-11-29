import React, { useEffect, useState } from 'react';
import { CRMProvider, useCRM } from './context/CRMContext';
import { Sidebar } from './components/Sidebar';
import { TabKey } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { OpportunitiesTable } from './components/tables/OpportunitiesTable';
import { OrdersTable } from './components/tables/OrdersTable';
import { FollowUpOrdersTable } from './components/tables/FollowUpOrdersTable';
import { InvoicesTable } from './components/tables/InvoicesTable';
import { DeliveriesTable } from './components/tables/DeliveriesTable';
import { RevenuesTable } from './components/tables/RevenuesTable';
import { FarmRegistriesTable } from './components/tables/FarmRegistriesTable';
import { ContactPeopleTable } from './components/tables/ContactPeopleTable';
import { AgentsTable } from './components/tables/AgentsTable';
import { CatalogTable } from './components/tables/CatalogTable';
import { HistoriesTable } from './components/tables/HistoriesTable';
import { StatusTablesView } from './components/tables/StatusTablesView';
import { OnlineInquiryView } from './components/tables/OnlineInquiryView';
import { ExpensesReportsView } from './components/expenses/ExpensesReportsView';
import { AdminBrandingModal } from './components/AdminBrandingModal';
import { DeploymentModal } from './components/DeploymentModal';
import { Menu, Settings, LogOut, UserRoundCog } from 'lucide-react';
import { ProfileModal } from './components/ProfileModal';
import { LoginPage } from './components/LoginPage';

const sectionTitles: Record<TabKey, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'CRM Operations Overview',
    subtitle: 'Real-time metrics, pipeline stages, delivery tracking and revenue status',
  },
  opportunities: {
    title: 'Opportunities',
    subtitle: 'Track leads, potential buys, and automated order generation',
  },
  orders: {
    title: 'Orders Management',
    subtitle: 'Automated 24h follow-up queuing and verification',
  },
  follow_up_orders: {
    title: 'Follow-Up Orders & Inquiries',
    subtitle: 'Quality resolution, callback scheduling, and order progression',
  },
  invoices: {
    title: 'Billing & Invoices',
    subtitle: 'Itemized billing calculated from the Market Prices master table',
  },
  deliveries: {
    title: 'Deliveries & Logistics',
    subtitle: 'Farm GPS coordinates, fulfillment verification, and payment collection',
  },
  revenues: {
    title: 'Recognized Revenues',
    subtitle: 'Only recorded when orders are Delivered AND Paid in Full',
  },
  farm_registries: {
    title: 'Farm Registries',
    subtitle: 'Official registered aquaculture farms, designated point persons, and assigned agents',
  },
  contact_people: {
    title: 'Contact Directory',
    subtitle: 'Farm contact personnel with auto-point-person designation',
  },
  agents: {
    title: 'Agents & Access Control',
    subtitle: 'ZITADEL-linked staff accounts, role assignments, and account activation',
  },
  catalog: {
    title: 'Catalog & Pricing',
    subtitle: 'Fish items, unit types and benchmark prices maintained in Market Prices',
  },
  histories: {
    title: 'Histories & Audit Trail',
    subtitle: 'Record of all updates across all CRM entries with old/new values and modifier names',
  },
  online_inquiry: { title: 'Online Inquiry', subtitle: 'Customer inquiries received from online channels' },
  online_inquiry_sources: { title: 'Online Inquiry Sources', subtitle: 'Manage the source options used by online inquiries' },
  petty_cash: { title: 'PETTY CASH', subtitle: 'Petty cash balance and cash activity' },
  expenses_overview: { title: 'Expense Report Overview', subtitle: 'Consolidated expenses, payroll, payment status and recent activity' },
  employees: { title: 'Employees', subtitle: 'Employee directory, employment details and hourly rates' },
  attendance: { title: 'Attendance', subtitle: 'Employee time-in and time-out records' },
  weekly_attendance: { title: 'Weekly Attendance', subtitle: 'Automatically calculated weekly work hours' },
  salaries: { title: 'Salaries', subtitle: 'Weekly salary calculations based on hourly rates and attendance' },
  disbursements: { title: 'Disbursements', subtitle: 'Track recurring business disbursements and payments' },
  purchases: { title: 'Purchases', subtitle: 'Track purchase expenses and receipts' },
  extra_expenses: { title: 'Extra Expenses', subtitle: 'Record miscellaneous business expenses' },
  disbursements_list: { title: 'Disbursements List', subtitle: 'Manage disbursement categories' },
  purchases_list: { title: 'Purchases List', subtitle: 'Manage purchase categories' },
  deposit_transactions: { title: 'Deposit Transactions', subtitle: 'Record incoming deposits and payment references' },
  payment_method_list: { title: 'Payment Method List', subtitle: 'Manage deposit payment method options' },
  status_tables: {
    title: 'Status & Lookup Master Tables',
    subtitle: 'System dropdown options and pipeline stages (Admin authorized)',
  },
};

const MainLayout: React.FC = () => {
  const { currentUser, authReady, branding, rolePermissions, logout } = useCRM();
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [workspace, setWorkspace] = useState<'crm'|'expenses'>('crm');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isBrandingOpen, setIsBrandingOpen] = useState(false);
  const [isDeploymentOpen, setIsDeploymentOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const authParams = new URLSearchParams(window.location.search);
  const pendingApproval = authParams.get('auth_error') === 'pending_approval';
  const authError = authParams.get('auth_error') === 'zitadel' || pendingApproval;
  const completingZitadelLogin = authParams.get('zitadel_login') === 'complete';
  // ZITADEL returns the OIDC state parameter to the registered post-logout URI.
  const loggedOut = authParams.get('logged_out') === '1' || authParams.get('state') === 'crm_logged_out';

  // Start the ZITADEL authorization flow automatically instead of showing a
  // separate CRM login screen. Do not interrupt the callback bootstrap: the
  // CRMContext effect exchanges the HttpOnly session for the local profile.
  useEffect(() => {
    if (authReady && !currentUser && !authError && !completingZitadelLogin && !loggedOut) {
      window.location.replace('/api/auth/zitadel');
    }
  }, [authReady, currentUser, authError, completingZitadelLogin, loggedOut]);

  if (!currentUser) {
    if (loggedOut) return <LoginPage />;
    if (authError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
          <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-lg font-semibold text-neutral-900">{pendingApproval ? 'Account awaiting Admin approval' : 'ZITADEL sign-in was not completed'}</h1>
            <p className="mt-2 text-sm leading-6 text-neutral-600">{pendingApproval ? 'Your CRM account has been created but is Inactive. A CRM Admin must activate your account before you can sign in. Please contact your administrator.' : 'The identity provider could not complete authentication. Please try again or contact your administrator if the problem continues.'}</p>
            {!pendingApproval && <a href="/api/auth/zitadel" className="mt-6 inline-flex items-center justify-center rounded-md bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800">Return to ZITADEL sign-in</a>}
          </div>
        </div>
      );
    }
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
        <p className="text-sm text-neutral-600">{completingZitadelLogin || !authReady ? 'Checking your secure CRM session…' : 'Redirecting to ZITADEL…'}</p>
      </div>
    );
  }

  const renderContent = () => {
    if (workspace === 'expenses') return <ExpensesReportsView activeTab={activeTab} />;
    const allowedTabs = currentUser?.role === 'Admin' ? Object.keys(sectionTitles) : (rolePermissions[currentUser?.role || ''] || ['dashboard']);
    if (!allowedTabs.includes(activeTab)) return allowedTabs.includes('dashboard') ? <DashboardView setActiveTab={setActiveTab} setWorkspace={setWorkspace} /> : <div className="p-8 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-600">No CRM sections are assigned to your role. Please contact an administrator.</div>;
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView setActiveTab={setActiveTab} setWorkspace={setWorkspace} />;
      case 'opportunities':
        return <OpportunitiesTable />;
      case 'orders':
        return <OrdersTable />;
      case 'follow_up_orders':
        return <FollowUpOrdersTable />;
      case 'invoices':
        return <InvoicesTable />;
      case 'deliveries':
        return <DeliveriesTable />;
      case 'revenues':
        return <RevenuesTable />;
      case 'farm_registries':
        return <FarmRegistriesTable />;
      case 'contact_people':
        return <ContactPeopleTable />;
      case 'agents':
        return <AgentsTable />;
      case 'catalog':
        return <CatalogTable />;
      case 'histories':
        return <HistoriesTable />;
      case 'status_tables':
        return <StatusTablesView />;
      case 'online_inquiry': return <OnlineInquiryView />;
      case 'petty_cash': return <ExpensesReportsView activeTab={'expenses_overview' as TabKey} />;
      default:
        return <DashboardView setActiveTab={setActiveTab} setWorkspace={setWorkspace} />;
    }
  };

  const currentMeta = sectionTitles[activeTab] || {
    title: 'Mesina Farms CRM',
    subtitle: 'Aquaculture operations and customer relations management',
  };

  return (
    <div className="min-h-screen bg-neutral-100/70 font-sans text-neutral-900 selection:bg-neutral-800 selection:text-white flex">
      {/* Side Bar Navigation (supports collapse to icons only & mobile drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
        workspace={workspace}
        setWorkspace={(next) => { setWorkspace(next); if (next === 'crm') setActiveTab('dashboard'); else setActiveTab('expenses_overview'); }}
        onOpenBranding={() => setIsBrandingOpen(true)}
        onOpenDeployment={() => setIsDeploymentOpen(true)}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-neutral-200 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 text-neutral-600 hover:text-black rounded hover:bg-neutral-100 transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-neutral-900 tracking-tight">
                  {currentMeta.title}
                </h1>
              </div>
              <p className="text-xs text-neutral-500 hidden sm:block">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-2">
            {currentUser.role === 'Admin' && <button
              onClick={() => setIsBrandingOpen(true)}
              className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs text-neutral-700 hover:text-black border border-neutral-300 rounded hover:bg-neutral-50 transition cursor-pointer flex items-center gap-1.5"
              title="Company Branding, Logo & Database Backup"
            >
              <Settings className="w-3.5 h-3.5 text-neutral-500" />
              <span className="hidden md:inline">Settings</span>
            </button>}
            <div className="ml-1 flex items-center gap-1 border-l border-neutral-200 pl-2">
              <button onClick={() => setIsProfileOpen(true)} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-neutral-100" title="Edit agent profile">
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-neutral-200 text-xs font-bold text-neutral-700">{currentUser.avatar_url ? <img src={currentUser.avatar_url} alt="" className="h-full w-full object-cover"/> : currentUser.name.charAt(0).toUpperCase()}</span>
                <span className="hidden sm:flex flex-col"><span className="max-w-32 truncate text-xs font-semibold leading-tight">{currentUser.name}</span><span className="text-[10px] text-neutral-500">{currentUser.role}</span></span>
                <UserRoundCog className="h-3.5 w-3.5 text-neutral-400"/>
              </button>
              <button onClick={logout} className="rounded p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600" title="Log off" aria-label="Log off"><LogOut className="h-4 w-4"/></button>
            </div>
          </div>
        </header>

        {/* Dynamic Table & Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>

      {/* Admin Branding & Data Backup Modal */}
      <AdminBrandingModal isOpen={isBrandingOpen} onClose={() => setIsBrandingOpen(false)} onOpenDeployment={() => { setIsBrandingOpen(false); setIsDeploymentOpen(true); }} />

      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />

      {/* Ubuntu Docker Bundle Modal (Admin Authorized) */}
      <DeploymentModal
        isOpen={isDeploymentOpen}
        onClose={() => setIsDeploymentOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <CRMProvider>
      <MainLayout />
    </CRMProvider>
  );
}
