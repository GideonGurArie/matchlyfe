import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import adminService from '@/services/adminService';
import adminMatchmakingService from '@/services/adminMatchmakingService';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Heart, ArrowLeft, Check, X, GitMerge, StickyNote, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { toast } from 'sonner';

const STATUS_LABELS = {
  all:      'הכל',
  new:      'חדשים',
  mutual:   'הדדיים',
  approved: 'אושרו',
  rejected: 'נדחו',
};

const STATUS_BADGE = {
  new:      { label: 'חדש',    className: 'bg-blue-100 text-blue-700' },
  reviewed: { label: 'נבדק',   className: 'bg-yellow-100 text-yellow-700' },
  approved: { label: 'אושר',   className: 'bg-green-100 text-green-700' },
  rejected: { label: 'נדחה',   className: 'bg-red-100 text-red-700' },
};

const GENDER_LABELS = { male: 'זכר', female: 'נקבה', other: 'אחר' };
const INTENT_LABELS = { serious: 'רציני', casual: 'קז׳ואל', friendship: 'חברות', undecided: 'עדיין לא יודע' };

function UserChip({ user, label }) {
  if (!user) return <div className="flex-1 text-xs text-muted-foreground">{label}</div>;
  return (
    <div className="flex-1 min-w-0">
      <p className="text-[10px] text-muted-foreground mb-1">{label}</p>
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
          {user.mainPhotoUrl ? (
            <img src={user.mainPhotoUrl} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-lg">
              {user.name?.[0] ?? '?'}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{user.name}{user.age ? `, ${user.age}` : ''}</p>
          <p className="text-[11px] text-muted-foreground truncate">
            {user.city}{user.gender ? ` · ${GENDER_LABELS[user.gender] ?? user.gender}` : ''}
          </p>
          {user.datingIntent && (
            <p className="text-[10px] text-muted-foreground truncate">
              {INTENT_LABELS[user.datingIntent] ?? user.datingIntent}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function NoteDialog({ likeId, onClose }) {
  const queryClient = useQueryClient();
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      const payload = { likeId, note: text.trim() };
      console.log("ADD NOTE PAYLOAD:", payload);
      return adminService.createAdminNote(likeId, text.trim());
    },
    onSuccess: () => {
      toast.success('ההערה נשמרה');
      queryClient.invalidateQueries({ queryKey: ['adminLikes'] });
      onClose();
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בשמירת ההערה'),
  });

  const handleSave = () => {
    console.log("CURRENT MATCH CASE:", { likeId });
    console.log("NOTE TEXT:", text);
    if (text.trim().length < 2) {
      setError('יש להזין הערה');
      return;
    }
    setError('');
    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <Card
        className="w-full max-w-sm p-5 space-y-4 rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-semibold text-base">הוסף הערת שדכן</h3>
        <div className="space-y-1">
          <textarea
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
            rows={4}
            value={text}
            onChange={(e) => { setText(e.target.value); if (error) setError(''); }}
            placeholder="הערה פנימית..."
            dir="rtl"
            autoFocus
          />
          {error && <p className="text-xs text-red-500 text-right">{error}</p>}
        </div>
        <div className="flex gap-2">
          <Button
            className="flex-1 rounded-xl"
            disabled={mutation.isPending}
            onClick={handleSave}
          >
            שמור
          </Button>
          <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>
            ביטול
          </Button>
        </div>
      </Card>
    </div>
  );
}

function LikeCard({ like, index }) {
  const queryClient = useQueryClient();
  const [noteOpen, setNoteOpen] = useState(false);

  const statusMutation = useMutation({
    mutationFn: (status) => adminService.updateLikeStatus(like.id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminLikes'] });
      toast.success('הסטטוס עודכן');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בעדכון סטטוס'),
  });

  const matchMutation = useMutation({
    mutationFn: () => adminMatchmakingService.createMatchCase({
      userAId: like.fromUserId,
      userBId: like.toUserId,
      sourceLikeId: like.id,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminLikes'] });
      queryClient.invalidateQueries({ queryKey: ['matchCases'] });
      toast.success('תיק שידוך נפתח בלוח השידוכים!');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה ביצירת תיק'),
  });

  const badge = STATUS_BADGE[like.status];
  const isMutual = like.isMutual;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.03 }}
      >
        <Card className="rounded-2xl p-4 space-y-3">
          {/* Header row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {badge && (
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${badge.className}`}>
                  {badge.label}
                </span>
              )}
              {isMutual && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                  לייק הדדי
                </span>
              )}
            </div>
            <span className="text-[11px] text-muted-foreground">
              {like.createdAt ? format(new Date(like.createdAt), 'dd/MM/yy HH:mm') : ''}
            </span>
          </div>

          {/* Users row */}
          <div className="flex items-center gap-3">
            <UserChip user={like.fromUser} label="שולח" />
            <div className="flex flex-col items-center gap-1 flex-shrink-0">
              <Heart className="w-5 h-5 text-primary" fill="currentColor" />
              {isMutual && <ArrowLeft className="w-4 h-4 text-primary rotate-180" />}
            </div>
            <UserChip user={like.toUser} label="מקבל" />
          </div>

          {/* Admin notes preview */}
          {like.notes?.length > 0 && (
            <p className="text-[11px] text-muted-foreground border-t border-border pt-2 truncate">
              הערה: {like.notes[like.notes.length - 1]?.text}
            </p>
          )}

          {/* Action buttons */}
          <div className="flex gap-2 flex-wrap">
            {like.status !== 'approved' && (
              <button
                onClick={() => statusMutation.mutate('approved')}
                disabled={statusMutation.isPending}
                className="flex items-center gap-1 text-[12px] px-3 py-1.5 rounded-xl bg-green-50 text-green-700 hover:bg-green-100 transition"
              >
                <Check className="w-3.5 h-3.5" />
                סמן כמתאים
              </button>
            )}
            {like.status !== 'rejected' && (
              <button
                onClick={() => statusMutation.mutate('rejected')}
                disabled={statusMutation.isPending}
                className="flex items-center gap-1 text-[12px] px-3 py-1.5 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 transition"
              >
                <X className="w-3.5 h-3.5" />
                דחה
              </button>
            )}
            <button
              onClick={() => matchMutation.mutate()}
              disabled={matchMutation.isPending}
              className="flex items-center gap-1 text-[12px] px-3 py-1.5 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition"
            >
              <GitMerge className="w-3.5 h-3.5" />
              צור תיק שידוך
            </button>
            <button
              onClick={() => setNoteOpen(true)}
              className="flex items-center gap-1 text-[12px] px-3 py-1.5 rounded-xl bg-muted text-muted-foreground hover:bg-muted/80 transition"
            >
              <StickyNote className="w-3.5 h-3.5" />
              הוסף הערה
            </button>
          </div>
        </Card>
      </motion.div>

      {noteOpen && <NoteDialog likeId={like.id} onClose={() => setNoteOpen(false)} />}
    </>
  );
}

function normalizeLikesResponse(res) {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.likes)) return res.likes;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

export default function AdminLikesDashboard() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [gender, setGender] = useState('');

  const { data: likes = [], isLoading } = useQuery({
    queryKey: ['adminLikes', statusFilter, search, city, gender],
    queryFn: async () => normalizeLikesResponse(
      await adminService.getAdminLikes({ status: statusFilter, search, city, gender })
    ),
    placeholderData: [],
  });

  const safeLikes     = Array.isArray(likes) ? likes : [];
  const newCount      = safeLikes.filter((l) => l.status === 'new').length;
  const mutualCount   = safeLikes.filter((l) => l.isMutual).length;
  const pendingCount  = safeLikes.filter((l) => l.status === 'new' || l.status === 'reviewed').length;
  const approvedCount = safeLikes.filter((l) => l.status === 'approved').length;

  const summaryCards = [
    { label: 'לייקים חדשים',      value: newCount,      color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'לייקים הדדיים',     value: mutualCount,   color: 'text-primary',    bg: 'bg-primary/10' },
    { label: 'ממתינים לטיפול',    value: pendingCount,  color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'שידוכים שאושרו',    value: approvedCount, color: 'text-green-600',  bg: 'bg-green-50' },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">לייקים לשידוך</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        {summaryCards.map((s) => (
          <Card key={s.label} className="p-3 rounded-2xl">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <div className="space-y-3 mb-5">
        {/* Status tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-medium transition ${
                statusFilter === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Text + city + gender filters */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="חיפוש לפי שם..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl h-10 pr-9"
            />
          </div>
          <Input
            placeholder="עיר"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl h-10 w-28"
          />
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-xl h-10 px-3 border border-border bg-background text-sm text-foreground"
          >
            <option value="">מגדר</option>
            <option value="male">זכר</option>
            <option value="female">נקבה</option>
            <option value="other">אחר</option>
          </select>
        </div>
      </div>

      {/* Like list */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-7 h-7 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : safeLikes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Heart className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-muted-foreground text-sm">אין לייקים להצגה</p>
        </div>
      ) : (
        <div className="space-y-3">
          {safeLikes.map((like, i) => (
            <LikeCard key={like.id} like={like} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
