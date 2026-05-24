import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Shuffle, Users, Flag } from 'lucide-react';
import { Card } from '@/components/ui/card';

const cards = [
  {
    to: '/admin/matchmaking',
    icon: LayoutDashboard,
    title: 'לוח שידוכים',
    description: 'ניהול תיקים, סטטוסים ושידוכים ידניים',
    color: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    to: '/admin/likes',
    icon: Shuffle,
    title: 'לייקים לשידוך',
    description: 'מי סימן את מי, לייקים הדדיים והפיכת לייק לתיק שידוך',
    color: 'text-chart-2',
    bg: 'bg-chart-2/10',
  },
  {
    to: '/admin/users',
    icon: Users,
    title: 'משתמשים',
    description: 'צפייה וניהול משתמשים',
    color: 'text-chart-3',
    bg: 'bg-chart-3/10',
  },
  {
    to: '/admin/reports',
    icon: Flag,
    title: 'דיווחים',
    description: 'טיפול בדיווחים וחסימות',
    color: 'text-destructive',
    bg: 'bg-destructive/10',
  },
];

export default function AdminHome() {
  const navigate = useNavigate();

  return (
    <div dir="rtl" className="p-4 max-w-2xl mx-auto">
      <div className="mb-8 mt-2">
        <h1 className="text-2xl font-bold text-foreground">מרכז ניהול</h1>
        <p className="text-sm text-muted-foreground mt-1">כלי הניהול של השדכן והמנהל</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cards.map(({ to, icon: Icon, title, description, color, bg }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className="text-right"
          >
            <Card className={`p-5 rounded-2xl hover:shadow-md transition-shadow space-y-3 border border-border`}>
              <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <h3 className={`font-semibold text-base ${color}`}>{title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
              </div>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
