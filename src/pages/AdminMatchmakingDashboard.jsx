import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import adminMatchmakingService from '@/services/adminMatchmakingService';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Heart, Search, ChevronLeft, ChevronRight, X,
  Flame, Clock, MessageCircle, CheckCircle2, XCircle,
  UserCheck, Send, StickyNote, GitMerge, AlertCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { toast } from 'sonner';

// ─── constants ────────────────────────────────────────────────────────────────

const COLUMNS = [
  { key: 'new',             label: 'חדש',              icon: Clock,          color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200' },
  { key: 'reviewing',       label: 'בבדיקה',           icon: Search,         color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  { key: 'candidate',       label: 'מועמד לשידוך',     icon: UserCheck,      color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  { key: 'contacted',       label: 'נשלחה פנייה',      icon: Send,           color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
  { key: 'in_conversation', label: 'בשיחה',            icon: MessageCircle,  color: 'text-teal-600',   bg: 'bg-teal-50',   border: 'border-teal-200' },
  { key: 'success',         label: 'הצליח',            icon: CheckCircle2,   color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200' },
  { key: 'rejected',        label: 'נדחה',             icon: XCircle,        color: 'text-red-600',    bg: 'bg-red-50',    border: 'border-red-200' },
];

const PRIORITY_CFG = {
  high:   { label: 'עדיפות גבוהה', className: 'bg-red-100 text-red-700' },
  medium: { label: 'עדיפות רגילה', className: 'bg-yellow-100 text-yellow-700' },
  low:    { label: 'עדיפות נמוכה', className: 'bg-slate-100 text-slate-600' },
};

const INTENT_LABELS = {
  serious: 'רציני', casual: 'קז׳ואל', friendship: 'חברות', undecided: 'לא יודע',
};

// ─── helpers ──────────────────────────────────────────────────────────────────

function Avatar({ user, size = 'md' }) {
  const dim = size === 'lg' ? 'w-16 h-16 rounded-2xl text-2xl' : 'w-10 h-10 rounded-xl text-base';
  return (
    <div className={`${dim} overflow-hidden flex-shrink-0 bg-muted flex items-center justify-center`}>
      {user?.mainPhotoUrl
        ? <img src={user.mainPhotoUrl} alt={user.name} className="w-full h-full object-cover" />
        : <span className="text-muted-foreground font-medium">{user?.name?.[0] ?? '?'}</span>
      }
    </div>
  );
}

function UserMini({ user }) {
  if (!user) return <div className="flex-1 text-xs text-muted-foreground">—</div>;
  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <Avatar user={user} size="sm" />
      <div className="min-w-0">
        <p className="text-xs font-semibold truncate">{user.name}{user.age ? `, ${user.age}` : ''}</p>
        <p className="text-[10px] text-muted-foreground truncate">{user.city}</p>
      </div>
    </div>
  );
}

function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CFG[priority];
  if (!cfg) return null;
  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function sharedInterests(a, b) {
  const setB = new Set(b?.interests ?? []);
  return (a?.interests ?? []).filter((i) => setB.has(i));
}

// ─── Kanban card ──────────────────────────────────────────────────────────────

function CaseCard({ matchCase, onClick }) {
  const { userA, userB, priority, status, updatedAt, notes } = matchCase;
  const mutual = matchCase.isMutual || matchCase.mutual;
  const shared = sharedInterests(userA, userB);
  const latestNote = notes?.at(-1);
  const col = COLUMNS.find((c) => c.key === status);

  return (
    <button
      onClick={onClick}
      className="w-full text-right group"
    >
      <Card className="p-3 rounded-2xl hover:shadow-md transition-shadow space-y-2 border border-border">
        {/* Users */}
        <div className="flex items-center gap-2">
          <UserMini user={userA} />
          <Heart className="w-3.5 h-3.5 text-primary flex-shrink-0" fill="currentColor" />
          <UserMini user={userB} />
        </div>

        {/* Badges row */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {priority && <PriorityBadge priority={priority} />}
          {mutual && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
              הדדי
            </span>
          )}
          {shared.length > 0 && (
            <span className="text-[10px] text-muted-foreground">
              {shared.slice(0, 2).join(' · ')}
              {shared.length > 2 ? ` +${shared.length - 2}` : ''}
            </span>
          )}
        </div>

        {/* Latest note */}
        {latestNote && (
          <p className="text-[10px] text-muted-foreground border-t border-border/60 pt-1.5 truncate">
            {latestNote.text}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {col && (
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${col.bg} ${col.color}`}>
              {col.label}
            </span>
          )}
          {updatedAt && (
            <span className="text-[10px] text-muted-foreground">
              {format(new Date(updatedAt), 'dd/MM HH:mm')}
            </span>
          )}
        </div>
      </Card>
    </button>
  );
}

// ─── Match case detail modal ──────────────────────────────────────────────────

function MatchCaseDetail({ matchCase, onClose }) {
  const queryClient = useQueryClient();
  const [noteText, setNoteText] = useState('');
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteError, setNoteError] = useState('');
  const { userA, userB, priority, status, notes = [], sourceLike } = matchCase;
  const shared = sharedInterests(userA, userB);

  const statusMutation = useMutation({
    mutationFn: (s) => adminMatchmakingService.updateMatchCaseStatus(matchCase.id, s),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['matchCases'] }); toast.success('סטטוס עודכן'); },
    onError: (err) => toast.error(err?.message || 'שגיאה'),
  });

  const priorityMutation = useMutation({
    mutationFn: (p) => adminMatchmakingService.updateMatchCase(matchCase.id, { priority: p }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['matchCases'] }); toast.success('עדיפות עודכנה'); },
    onError: (err) => toast.error(err?.message || 'שגיאה'),
  });

  const noteMutation = useMutation({
    mutationFn: () => {
      const payload = { matchCaseId: matchCase.id, note: noteText.trim() };
      console.log("ADD NOTE PAYLOAD:", payload);
      return adminMatchmakingService.addMatchCaseNote(matchCase.id, noteText.trim());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchCases'] });
      toast.success('ההערה נשמרה');
      setNoteText('');
      setNoteError('');
      setShowNoteForm(false);
    },
    onError: (err) => toast.error(err?.message || 'שגיאה'),
  });

  const matchMutation = useMutation({
    mutationFn: () => adminMatchmakingService.createManualMatchFromCase(matchCase.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchCases'] });
      toast.success('שידוך נוצר בהצלחה!');
      onClose();
    },
    onError: (err) => toast.error(err?.message || 'שגיאה ביצירת שידוך'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => adminMatchmakingService.updateMatchCaseStatus(matchCase.id, 'rejected'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchCases'] });
      toast.success('התיק נדחה');
      onClose();
    },
    onError: (err) => toast.error(err?.message || 'שגיאה'),
  });

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 220 }}
        className="w-full max-w-2xl bg-background rounded-t-3xl md:rounded-3xl p-5 pb-8 space-y-5 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        {/* Handle */}
        <div className="w-10 h-1 bg-border rounded-full mx-auto md:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">תיק שידוך</h2>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-muted transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Side-by-side profiles */}
        <div className="grid grid-cols-2 gap-3">
          {[userA, userB].map((u, idx) => (
            <Card key={idx} className="p-3 rounded-2xl space-y-2">
              <div className="flex items-center gap-2">
                <Avatar user={u} size="lg" />
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{u?.name}</p>
                  <p className="text-xs text-muted-foreground">{u?.age ? `${u.age} שנים` : ''}</p>
                  <p className="text-xs text-muted-foreground truncate">{u?.city}</p>
                </div>
              </div>
              {u?.datingIntent && (
                <p className="text-xs text-muted-foreground">
                  {INTENT_LABELS[u.datingIntent] ?? u.datingIntent}
                </p>
              )}
              {u?.bio && (
                <p className="text-xs text-foreground line-clamp-3 leading-relaxed">{u.bio}</p>
              )}
              {u?.interests?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {u.interests.slice(0, 4).map((t) => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>

        {/* Shared interests */}
        {shared.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1.5">תחומי עניין משותפים</p>
            <div className="flex flex-wrap gap-1.5">
              {shared.map((t) => (
                <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Source like */}
        {sourceLike && (
          <div className="text-xs text-muted-foreground bg-muted/50 rounded-xl px-3 py-2">
            לייק מקור: {sourceLike.type === 'superlike' ? '⭐ סופרלייק' : '❤️ לייק'} · {
              sourceLike.createdAt ? format(new Date(sourceLike.createdAt), 'dd/MM/yy') : ''
            }
          </div>
        )}

        {/* Status selector */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">סטטוס תיק</p>
          <div className="flex gap-1.5 flex-wrap">
            {COLUMNS.map((col) => (
              <button
                key={col.key}
                onClick={() => statusMutation.mutate(col.key)}
                disabled={statusMutation.isPending}
                className={`text-xs px-2.5 py-1.5 rounded-xl font-medium transition ${
                  status === col.key
                    ? `${col.bg} ${col.color} ring-2 ring-current ring-offset-1`
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>

        {/* Priority selector */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">עדיפות</p>
          <div className="flex gap-2">
            {Object.entries(PRIORITY_CFG).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => priorityMutation.mutate(key)}
                disabled={priorityMutation.isPending}
                className={`text-xs px-3 py-1.5 rounded-xl font-medium transition ${
                  priority === key
                    ? `${cfg.className} ring-2 ring-current ring-offset-1`
                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Notes timeline */}
        {notes.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">היסטוריית הערות</p>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {notes.map((note, i) => (
                <div key={i} className="bg-muted/50 rounded-xl px-3 py-2">
                  <p className="text-xs text-foreground leading-relaxed">{note.text}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {note.adminName ?? 'שדכן'} · {note.createdAt ? format(new Date(note.createdAt), 'dd/MM/yy HH:mm') : ''}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add note */}
        {showNoteForm ? (
          <div className="space-y-2">
            <textarea
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
              rows={3}
              value={noteText}
              onChange={(e) => { setNoteText(e.target.value); if (noteError) setNoteError(''); }}
              placeholder="הוסף הערה לתיק..."
              dir="rtl"
              autoFocus
            />
            {noteError && <p className="text-xs text-red-500 text-right">{noteError}</p>}
            <div className="flex gap-2">
              <Button
                size="sm"
                className="rounded-xl"
                disabled={noteMutation.isPending}
                onClick={() => {
                  console.log("CURRENT MATCH CASE:", matchCase);
                  console.log("NOTE TEXT:", noteText);
                  if (noteText.trim().length < 2) {
                    setNoteError('יש להזין הערה');
                    return;
                  }
                  setNoteError('');
                  noteMutation.mutate();
                }}
              >
                שמור הערה
              </Button>
              <Button size="sm" variant="outline" className="rounded-xl" onClick={() => { setShowNoteForm(false); setNoteError(''); }}>
                ביטול
              </Button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowNoteForm(true)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition"
          >
            <StickyNote className="w-4 h-4" />
            הוסף הערה
          </button>
        )}

        {/* Primary actions */}
        <div className="flex gap-2 pt-1">
          <Button
            className="flex-1 rounded-2xl gap-2"
            onClick={() => matchMutation.mutate()}
            disabled={matchMutation.isPending || status === 'success' || status === 'rejected'}
          >
            <GitMerge className="w-4 h-4" />
            צור שידוך
          </Button>
          <Button
            variant="outline"
            className="rounded-2xl gap-2 text-destructive border-destructive/40 hover:bg-destructive/10"
            onClick={() => rejectMutation.mutate()}
            disabled={rejectMutation.isPending || status === 'rejected'}
          >
            <XCircle className="w-4 h-4" />
            דחה
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Kanban column ────────────────────────────────────────────────────────────

function KanbanColumn({ col, cases, onCardClick }) {
  const Icon = col.icon;
  return (
    <div className={`min-w-[272px] w-[272px] flex flex-col gap-2 p-3 rounded-2xl ${col.bg} border ${col.border}`}>
      {/* Column header */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-1.5">
          <Icon className={`w-4 h-4 ${col.color}`} />
          <h3 className={`text-sm font-bold ${col.color}`}>{col.label}</h3>
        </div>
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white/70 ${col.color}`}>
          {cases.length}
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-280px)]">
        {cases.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <CaseCard matchCase={c} onClick={() => onCardClick(c)} />
          </motion.div>
        ))}
        {cases.length === 0 && (
          <p className={`text-xs text-center py-8 ${col.color} opacity-50`}>אין תיקים</p>
        )}
      </div>
    </div>
  );
}

// ─── Summary stat card ────────────────────────────────────────────────────────

function StatCard({ label, value, color, bg }) {
  return (
    <Card className="p-4 rounded-2xl flex-1 min-w-[120px]">
      <p className={`text-2xl font-bold ${color}`}>{value ?? '—'}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </Card>
  );
}

// ─── Main dashboard ───────────────────────────────────────────────────────────

export default function AdminMatchmakingDashboard() {
  const isMobile = useIsMobile();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [selectedCase, setSelectedCase] = useState(null);
  const [mobileCol, setMobileCol] = useState('new');
  const scrollRef = useRef(null);

  const { data: stats = {} } = useQuery({
    queryKey: ['matchmakingStats'],
    queryFn: adminMatchmakingService.getMatchmakingStats,
  });

  const { data: cases = [], isLoading } = useQuery({
    queryKey: ['matchCases', search],
    queryFn: () => adminMatchmakingService.getMatchCases({ search }),
    select: (res) => Array.isArray(res) ? res : Array.isArray(res?.cases) ? res.cases : Array.isArray(res?.items) ? res.items : Array.isArray(res?.data) ? res.data : [],
    placeholderData: [],
  });

  // Group cases by status
  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col.key] = cases.filter((c) => c.status === col.key);
    return acc;
  }, {});

  const summaryStats = [
    { label: 'סה״כ תיקים',    value: cases.length,                                         color: 'text-foreground',  bg: '' },
    { label: 'ממתינים לטיפול', value: (grouped.new?.length ?? 0) + (grouped.reviewing?.length ?? 0), color: 'text-yellow-600', bg: '' },
    { label: 'בשיחה',          value: grouped.in_conversation?.length ?? 0,                 color: 'text-teal-600',    bg: '' },
    { label: 'שידוכים שהצליחו', value: stats.success ?? grouped.success?.length ?? 0,      color: 'text-green-600',   bg: '' },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 bg-background/95 backdrop-blur border-b border-border z-30 px-4 pt-4 pb-3 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">לוח ניהול שידוכים</h1>
        </div>

        {/* Stats row */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {summaryStats.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="חיפוש לפי שם..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-xl h-10 pr-9"
          />
        </div>

        {/* Mobile: column tabs */}
        {isMobile && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
            {COLUMNS.map((col) => {
              const Icon = col.icon;
              const count = grouped[col.key]?.length ?? 0;
              return (
                <button
                  key={col.key}
                  onClick={() => setMobileCol(col.key)}
                  className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                    mobileCol === col.key
                      ? `${col.bg} ${col.color} ring-1 ring-current`
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {col.label}
                  {count > 0 && (
                    <span className="bg-white/70 rounded-full px-1 text-[10px] font-bold">{count}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Board */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : isMobile ? (
        /* Mobile: single column */
        <div className="flex-1 p-4">
          {(() => {
            const col = COLUMNS.find((c) => c.key === mobileCol);
            if (!col) return null;
            return (
              <KanbanColumn
                col={col}
                cases={grouped[col.key] ?? []}
                onCardClick={setSelectedCase}
              />
            );
          })()}
        </div>
      ) : (
        /* Desktop: horizontal Kanban */
        <div
          ref={scrollRef}
          className="flex-1 flex gap-3 overflow-x-auto p-4 pb-6"
        >
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.key}
              col={col}
              cases={grouped[col.key] ?? []}
              onCardClick={setSelectedCase}
            />
          ))}
        </div>
      )}

      {/* Case detail modal */}
      <AnimatePresence>
        {selectedCase && (
          <MatchCaseDetail
            matchCase={selectedCase}
            onClose={() => setSelectedCase(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
