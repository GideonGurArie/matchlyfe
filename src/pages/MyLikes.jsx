import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import likesService from '@/services/likesService';
import { Heart, Trash2, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { toast } from 'sonner';

const STATUS_CONFIG = {
  new:                  { label: 'נשלח לשדכן',          className: 'bg-blue-50 text-blue-700' },
  reviewed:             { label: 'בטיפול',               className: 'bg-yellow-50 text-yellow-700' },
  approved:             { label: 'השדכן סימן כמתאים',   className: 'bg-green-50 text-green-700' },
  rejected:             { label: 'לא התקדם',             className: 'bg-red-50 text-red-700' },
  manual_match_created: { label: 'נוצר שידוך',           className: 'bg-primary/10 text-primary' },
};

const INTENT_LABELS = {
  serious:    'מערכת יחסים רצינית',
  casual:     'פגישות',
  friendship: 'חברות',
  undecided:  'עדיין לא יודע/ת',
};

function canDelete(status) {
  return status === 'new' || status === 'reviewed';
}

function ProfileSheet({ like, onClose }) {
  const [imgFailed, setImgFailed] = useState(false);
  const u = like.likedUser;
  if (!u) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="w-full max-w-lg bg-background rounded-t-3xl p-5 pb-10 space-y-4 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <div className="w-12 h-1 bg-border rounded-full mx-auto mb-2" />

        {u.mainPhotoUrl && !imgFailed && (
          <div className="w-full h-56 rounded-2xl overflow-hidden">
            <img
              src={u.mainPhotoUrl}
              alt={u.name}
              className="w-full h-full object-cover"
              onError={() => setImgFailed(true)}
            />
          </div>
        )}

        <div>
          <h2 className="text-xl font-bold">
            {u.name}{u.age ? `, ${u.age}` : ''}
          </h2>
          <p className="text-sm text-muted-foreground">
            {[u.city, u.region].filter(Boolean).join(', ')}
          </p>
          {u.datingIntent && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {INTENT_LABELS[u.datingIntent] ?? u.datingIntent}
            </p>
          )}
        </div>

        {u.bio && (
          <p className="text-sm text-foreground leading-relaxed">{u.bio}</p>
        )}

        {u.interests?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {u.interests.map((interest) => (
              <span
                key={interest}
                className="text-xs px-3 py-1 rounded-full bg-primary/10 text-primary"
              >
                {interest}
              </span>
            ))}
          </div>
        )}

        <Button variant="outline" className="w-full rounded-2xl" onClick={onClose}>
          סגור
        </Button>
      </motion.div>
    </div>
  );
}

function LikeCard({ like, index }) {
  const queryClient = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const u = like.likedUser;
  const statusCfg = STATUS_CONFIG[like.status] ?? { label: like.status, className: 'bg-muted text-muted-foreground' };
  const deletable = canDelete(like.status);

  const deleteMutation = useMutation({
    mutationFn: () => likesService.deleteMyLike(like.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myLikes'] });
      toast.success('הבחירה בוטלה');
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בביטול הבחירה'),
  });

  if (!u) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ delay: index * 0.04 }}
        className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border"
      >
        {/* Photo / avatar */}
        <button
          onClick={() => setSheetOpen(true)}
          className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 bg-muted"
        >
          {u.mainPhotoUrl && !imgFailed ? (
            <img
              src={u.mainPhotoUrl}
              alt={u.name}
              className="w-full h-full object-cover"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
              {u.name?.[0]?.toUpperCase() ?? '?'}
            </div>
          )}
        </button>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-sm">
              {u.name}{u.age ? `, ${u.age}` : ''}
            </h3>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${statusCfg.className}`}>
              {statusCfg.label}
            </span>
          </div>
          {(u.city || u.region) && (
            <p className="text-xs text-muted-foreground truncate">
              {[u.city, u.region].filter(Boolean).join(', ')}
            </p>
          )}
          {u.datingIntent && (
            <p className="text-xs text-muted-foreground truncate">
              {INTENT_LABELS[u.datingIntent] ?? u.datingIntent}
            </p>
          )}
          {u.bio && (
            <p className="text-[11px] text-muted-foreground truncate mt-0.5">{u.bio}</p>
          )}
          {Array.isArray(u.interests) && u.interests.length > 0 && (
            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
              {u.interests.slice(0, 3).join(' · ')}
            </p>
          )}
          {like.createdAt && (
            <p className="text-[10px] text-muted-foreground mt-1">
              {format(new Date(like.createdAt), 'dd/MM/yy')}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 flex-shrink-0">
          <button
            onClick={() => setSheetOpen(true)}
            className="p-2 rounded-xl hover:bg-muted transition"
            title="צפה בפרופיל"
          >
            <Eye className="w-4 h-4 text-muted-foreground" />
          </button>

          {deletable ? (
            <button
              onClick={() => deleteMutation.mutate()}
              disabled={deleteMutation.isPending}
              className="p-2 rounded-xl hover:bg-destructive/10 transition"
              title="בטל בחירה"
            >
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </button>
          ) : (
            <button
              disabled
              title="הבחירה כבר בטיפול מתקדם"
              className="p-2 rounded-xl opacity-30 cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {sheetOpen && <ProfileSheet like={like} onClose={() => setSheetOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function normalizeLikes(response) {
  const arr = Array.isArray(response)          ? response
    : Array.isArray(response?.likes)           ? response.likes
    : Array.isArray(response?.data)            ? response.data
    : [];

  // Normalize the embedded user — backend may use likedUser, toUser, or user
  return arr.map((like) => ({
    ...like,
    likedUser: like.likedUser || like.toUser || like.user || null,
  }));
}

export default function MyLikes() {
  const navigate = useNavigate();

  const { data: likes = [], isLoading } = useQuery({
    queryKey: ['myLikes'],
    queryFn: async () => normalizeLikes(await likesService.getMyLikes()),
    placeholderData: [],
  });

  const safeLikes = Array.isArray(likes) ? likes : [];
  const activeLikes = safeLikes.filter((l) => l.status !== 'rejected');

  return (
    <div dir="rtl" className="px-4 pt-4 pb-4 font-heebo">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-xl font-bold">הבחירות שלי</h1>
        <Badge variant="secondary" className="rounded-full">{activeLikes.length}</Badge>
      </div>
      <p className="text-sm text-muted-foreground mb-5">
        אנשים שסימנת בלב ומעניינים אותך להיכרות
      </p>

      {/* Loading */}
      {isLoading && (
        <div className="flex justify-center py-20">
          <div className="w-7 h-7 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && safeLikes.length === 0 && (
        <div className="flex flex-col items-center justify-center h-[55vh] text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Heart className="w-7 h-7 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">עדיין לא סימנת אף אחד</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs">
            כשתלחץ על הלב בפרופיל שמעניין אותך, הוא יופיע כאן.
          </p>
          <Button
            onClick={() => navigate('/discover')}
            className="rounded-2xl px-6"
          >
            חזור לגילוי
          </Button>
        </div>
      )}

      {/* Like cards */}
      {!isLoading && safeLikes.length > 0 && (
        <AnimatePresence>
          <div className="space-y-3">
            {safeLikes.map((like, i) => (
              <LikeCard key={like.id} like={like} index={i} />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
