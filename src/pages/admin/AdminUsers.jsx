import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import reportService from '@/services/reportService';
import { ArrowRight, Ban, EyeOff, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function AdminUsers() {
  const queryClient = useQueryClient();

  // Backend: GET /api/admin/users → all users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['adminAllUsers'],
    queryFn: reportService.getAllUsers,
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.users) ? res.users : Array.isArray(res?.data) ? res.data : [],
  });

  const toggleHidden = useMutation({
    mutationFn: ({ id, isHidden }) =>
      // Backend: PATCH /api/admin/users/:id/status → toggle visibility
      reportService.updateUserStatus(id, { isHidden: !isHidden }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAllUsers'] });
      toast.success('עודכן');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בעדכון.'),
  });

  const toggleActive = useMutation({
    mutationFn: ({ id, isActive }) =>
      // Backend: PATCH /api/admin/users/:id/status → toggle active/banned state
      reportService.updateUserStatus(id, { isActive: !isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAllUsers'] });
      toast.success('עודכן');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בעדכון.'),
  });

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo p-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="p-1.5 rounded-lg hover:bg-muted transition">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold">ניהול משתמשים</h1>
        <Badge variant="secondary" className="rounded-full mr-auto">{users.length}</Badge>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((user) => (
            <div key={user.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border">
              <div className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0">
                <img
                  src={user.mainPhotoUrl || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm truncate">{user.name}</span>
                  {user.isHidden && <Badge variant="destructive" className="text-[10px] py-0">מוסתר</Badge>}
                  {!user.isActive && <Badge variant="secondary" className="text-[10px] py-0">לא פעיל</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">
                  {user.city} • {user.age} • {user.gender === 'male' ? 'גבר' : user.gender === 'female' ? 'אישה' : 'אחר'}
                </p>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => toggleHidden.mutate({ id: user.id, isHidden: user.isHidden })}
                  title={user.isHidden ? 'הצג' : 'הסתר'}
                >
                  {user.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-lg"
                  onClick={() => toggleActive.mutate({ id: user.id, isActive: user.isActive })}
                  title={user.isActive ? 'חסום' : 'בטל חסימה'}
                >
                  <Ban className={`w-3.5 h-3.5 ${!user.isActive ? 'text-destructive' : ''}`} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
