import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import reportService from '@/services/reportService';
import { ArrowRight, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { format } from 'date-fns';

const reasonLabels = {
  fake_profile: 'פרופיל מזויף',
  disrespectful: 'הודעות לא מכבדות',
  harassment: 'הטרדה',
  inappropriate_photo: 'תמונה לא מתאימה',
  other: 'אחר',
};

const statusColors = {
  new: 'bg-destructive/10 text-destructive',
  in_progress: 'bg-accent text-accent-foreground',
  closed: 'bg-muted text-muted-foreground',
};

const statusLabels = {
  new: 'חדש',
  in_progress: 'בטיפול',
  closed: 'נסגר',
};

export default function AdminReports() {
  const queryClient = useQueryClient();

  // Backend: GET /api/admin/reports → all reports
  // Each report may include reporter/reported user info embedded by the backend
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['adminAllReports'],
    queryFn: reportService.getAllReports,
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.reports) ? res.reports : Array.isArray(res?.data) ? res.data : [],
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => reportService.updateReportStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAllReports'] });
      toast.success('סטטוס עודכן');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בעדכון.'),
  });

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo p-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="p-1.5 rounded-lg hover:bg-muted transition">
          <ArrowRight className="w-5 h-5" />
        </Link>
        <h1 className="text-xl font-bold">ניהול דיווחים</h1>
        <Badge variant="secondary" className="rounded-full mr-auto">{reports.length}</Badge>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20">
          <Flag className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">אין דיווחים</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            // Backend may embed reporter/reported user names directly
            const reportedName = report.reportedUser?.name || report.reportedUserId || 'לא ידוע';
            const reporterName = report.reporterUser?.name || report.reporterUserId || 'לא ידוע';
            const ts = report.createdAt || report.created_date;

            return (
              <div key={report.id} className="p-4 rounded-2xl bg-card border space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge className={`${statusColors[report.status]} text-xs mb-2`}>
                      {statusLabels[report.status]}
                    </Badge>
                    <h3 className="font-semibold text-sm">{reasonLabels[report.reason] || report.reason}</h3>
                    {report.description && (
                      <p className="text-xs text-muted-foreground mt-1">{report.description}</p>
                    )}
                  </div>
                  {ts && (
                    <span className="text-[10px] text-muted-foreground">
                      {format(new Date(ts), 'dd/MM/yyyy')}
                    </span>
                  )}
                </div>

                <div className="flex gap-4 text-xs">
                  <div>
                    <span className="text-muted-foreground">מדווח: </span>
                    <span className="font-medium">{reporterName}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">מדווח עליו: </span>
                    <span className="font-medium">{reportedName}</span>
                  </div>
                </div>

                <Select
                  value={report.status}
                  onValueChange={(v) => updateStatus.mutate({ id: report.id, status: v })}
                >
                  <SelectTrigger className="h-9 rounded-xl w-40 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">חדש</SelectItem>
                    <SelectItem value="in_progress">בטיפול</SelectItem>
                    <SelectItem value="closed">נסגר</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
