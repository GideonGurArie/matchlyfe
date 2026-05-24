import { useQuery } from '@tanstack/react-query';
import reportService from '@/services/reportService';
import matchService from '@/services/matchService';
import { Users, Heart, Flag, UserPlus, Shuffle, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';

export default function AdminDashboard() {
  // Backend: GET /api/admin/users → all users
  const { data: safeUsers = [] } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: reportService.getAllUsers,
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.users) ? res.users : Array.isArray(res?.data) ? res.data : [],
  });

  // Backend: GET /api/matches → all matches (admin sees all)
  const { data: matches = [] } = useQuery({
    queryKey: ['adminMatches'],
    queryFn: matchService.getMatches,
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.matches) ? res.matches : Array.isArray(res?.data) ? res.data : [],
  });

  // Backend: GET /api/admin/reports → all reports
  const { data: safeReports = [] } = useQuery({
    queryKey: ['adminReports'],
    queryFn: reportService.getAllReports,
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.reports) ? res.reports : Array.isArray(res?.data) ? res.data : [],
  });

  // @ts-ignore
  const openReports = safeReports.filter((r) => r.status === 'new' || r.status === 'in_progress');

  // @ts-ignore
  const newThisWeek = safeUsers.filter((u) => {
    const d = new Date(u.createdAt || u.created_date || 0);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d >= weekAgo;
  });

  const stats = [
    { label: 'משתמשים', value: safeUsers.length, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'מאצ׳ים', value: matches.length, icon: Heart, color: 'text-chart-2', bg: 'bg-chart-2/10' },
    { label: 'דיווחים פתוחים', value: openReports.length, icon: Flag, color: 'text-destructive', bg: 'bg-destructive/10' },
    { label: 'חדשים השבוע', value: newThisWeek.length, icon: UserPlus, color: 'text-chart-3', bg: 'bg-chart-3/10' },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">ניהול — Matchly</h1>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4 rounded-2xl">
              <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>
                <Icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </Card>
          );
        })}
      </div>

      <div className="space-y-3">
        <Link to="/admin/matchmaking" className="block p-4 rounded-2xl bg-primary/5 border border-primary/20 hover:shadow-sm transition">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-sm text-primary">לוח שידוכים — Kanban</h3>
              <p className="text-xs text-muted-foreground">ניהול תיקי שידוך ומעקב לפי סטטוס</p>
            </div>
          </div>
        </Link>
        <Link to="/admin/users" className="block p-4 rounded-2xl bg-card border hover:shadow-sm transition">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-sm">ניהול משתמשים</h3>
              <p className="text-xs text-muted-foreground">{safeUsers.length} משתמשים רשומים</p>
            </div>
          </div>
        </Link>
        <Link to="/admin/reports" className="block p-4 rounded-2xl bg-card border hover:shadow-sm transition">
          <div className="flex items-center gap-3">
            <Flag className="w-5 h-5 text-destructive" />
            <div>
              <h3 className="font-semibold text-sm">ניהול דיווחים</h3>
              <p className="text-xs text-muted-foreground">{openReports.length} דיווחים פתוחים</p>
            </div>
          </div>
        </Link>
        <Link to="/admin/likes" className="block p-4 rounded-2xl bg-card border hover:shadow-sm transition">
          <div className="flex items-center gap-3">
            <Shuffle className="w-5 h-5 text-primary" />
            <div>
              <h3 className="font-semibold text-sm">לייקים לשידוך</h3>
              <p className="text-xs text-muted-foreground">בדיקה ואישור לייקים על ידי שדכן</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
