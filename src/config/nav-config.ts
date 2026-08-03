import { NavGroup } from '@/types';

export const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: 'dashboard', shortcut: ['d', 'd'] },
      { title: 'Clients', url: '/dashboard/clients', icon: 'teams', shortcut: ['c', 'l'] },
      { title: 'Projects', url: '/dashboard/projects', icon: 'workspace', shortcut: ['p', 'r'] },
      { title: 'Income', url: '/dashboard/income', icon: 'trendingUp', shortcut: ['i', 'n'] },
      { title: 'Expenses', url: '/dashboard/expenses', icon: 'trendingDown', shortcut: ['e', 'x'] },
      { title: 'Invoices', url: '/dashboard/invoices', icon: 'fileTypeXls', shortcut: ['i', 'v'] },
      { title: 'Reports', url: '/dashboard/reports', icon: 'fileTypePdf', shortcut: ['r', 'p'] },
      { title: 'Settings', url: '/dashboard/settings', icon: 'settings', shortcut: ['s', 't'] }
    ]
  }
];
