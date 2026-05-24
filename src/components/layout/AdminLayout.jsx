import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { LogOut } from 'lucide-react';

const navItems = [
  { to: '/admin',             label: 'מרכז ניהול',    end: true },
  { to: '/admin/matchmaking', label: 'לוח שידוכים' },
  { to: '/admin/likes',       label: 'לייקים לשידוך' },
  { to: '/admin/users',       label: 'משתמשים' },
  { to: '/admin/reports',     label: 'דיווחים' },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo">
      <nav className="sticky top-0 z-30 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-4 flex items-center gap-1 overflow-x-auto py-2">
          {navItems.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="mr-auto flex-shrink-0 p-1.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition"
            title="יציאה"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>
      <Outlet />
    </div>
  );
}
