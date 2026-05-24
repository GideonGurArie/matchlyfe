import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';
import likesService from '@/services/likesService';
import reportService from '@/services/reportService';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';
import ProfileCard from '@/components/discover/ProfileCard';
import ActionButtons from '@/components/discover/ActionButtons';
import ProfileFullView from '@/components/discover/ProfileFullView';
import ReportDialog from '@/components/shared/ReportDialog';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

// ─── profile normalizer ───────────────────────────────────────────────────────

function calculateAge(birthDate) {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age > 0 ? age : null;
}

// Convert { "שאיפה": "תשובה" } OR [{ question, answer }] → always [{ question, answer }]
function normalizePrompts(raw) {
  if (Array.isArray(raw)) {
    return raw.filter((item) => item && (item.question || item.answer));
  }
  if (raw && typeof raw === 'object') {
    return Object.entries(raw)
      .filter(([, answer]) => answer !== null && answer !== undefined && answer !== '')
      .map(([question, answer]) => ({ question, answer }));
  }
  return [];
}

function normalizeProfile(p) {

  // backend may return flat object or { user: {...}, ...rest }
  const u = p?.user ?? p;

  const id =
    p.id    || p._id    || p.userId    ||
    u.id    || u._id    || u.userId    || null;

  const name =
    p.name  || p.fullName ||
    u.name  || u.fullName || 'ללא שם';

  const birthDate = p.birthDate || u.birthDate || null;

  const age =
    (typeof p.age === 'number' ? p.age : null) ??
    (typeof u.age === 'number' ? u.age : null) ??
    calculateAge(birthDate);

  const city         = p.city        || u.city        || '';
  const region       = p.region      || u.region      || '';
  const gender       = p.gender      || u.gender      || '';
  const datingIntent = p.datingIntent|| u.datingIntent|| '';
  const bio          = p.bio         || u.bio         || '';
  const isVerified   = p.isVerified  || u.isVerified  || false;

  const interests = Array.isArray(p.interests)
    ? p.interests : Array.isArray(u.interests) ? u.interests : [];

  const profilePrompts = normalizePrompts(p.profilePrompts ?? u.profilePrompts);

  const photoUrls = Array.isArray(p.photoUrls)
    ? p.photoUrls : Array.isArray(u.photoUrls) ? u.photoUrls : [];

  const mainPhotoUrl =
    p.mainPhotoUrl || u.mainPhotoUrl || photoUrls[0] || null;

  return {
    id, name, age, birthDate,
    city, region, gender, datingIntent, bio,
    interests, profilePrompts,
    mainPhotoUrl, photoUrls, isVerified,
  };
}

function extractProfiles(response) {
  const raw = Array.isArray(response)                  ? response
    : Array.isArray(response?.recommendations)         ? response.recommendations
    : Array.isArray(response?.users)                   ? response.users
    : Array.isArray(response?.data)                    ? response.data
    : [];
  return raw.map((p) => normalizeProfile(p));
}

// ─── component ────────────────────────────────────────────────────────────────

export default function Discover() {
  const queryClient = useQueryClient();
  const { data: myProfile } = useCurrentProfile();

  // ── local profile state (independent of query cache) ────────────────────
  const [profiles, setProfiles]       = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reportOpen, setReportOpen]   = useState(false);
  const [fullViewProfile, setFullViewProfile] = useState(null);

  // ── fetch ────────────────────────────────────────────────────────────────
  const { data: fetchedProfiles, isLoading: profilesLoading, refetch } = useQuery({
    queryKey: ['discoverProfiles'],
    queryFn: async () => extractProfiles(await api.get('/api/recommendations')),
    enabled: !!myProfile,
    staleTime: 0,
  });

  // Sync fetched data into local state; reset index on every fresh load
  useEffect(() => {
    if (Array.isArray(fetchedProfiles) && fetchedProfiles.length > 0) {
      setProfiles(fetchedProfiles);
      setCurrentIndex(0);
    }
  }, [fetchedProfiles]);

  // ── current profile ──────────────────────────────────────────────────────
  const currentProfile = profiles[currentIndex] ?? null;

  const commonInterests = useMemo(() => {
    if (!myProfile?.interests || !currentProfile?.interests) return [];
    return myProfile.interests.filter((i) => currentProfile.interests.includes(i));
  }, [myProfile, currentProfile]);

  // ── pass: local only, no API ─────────────────────────────────────────────
  const handlePass = () => {
    console.log('PASS — advancing from index', currentIndex);
    setCurrentIndex((prev) => prev + 1);
  };

  // ── like / superlike ─────────────────────────────────────────────────────
  const likeMutation = useMutation({
    mutationFn: ({ type, targetProfile }) => {
      const toUserId = targetProfile?.id;
      if (!toUserId) return Promise.reject(new Error('לא נמצא מזהה משתמש'));
      return likesService.createLike(toUserId, type);
    },
    onSuccess: () => {
      toast.success('הלייק נשמר ונשלח לשדכן');
      queryClient.invalidateQueries({ queryKey: ['myLikes'] });
      setCurrentIndex((prev) => prev + 1);
    },
    onError: (err) => {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('already') || err?.status === 409) {
        toast.error('כבר סימנת את המשתמש הזה');
        setCurrentIndex((prev) => prev + 1);
      } else {
        toast.error(msg || 'שגיאה. נסה שוב.');
      }
    },
  });

  // ── block ────────────────────────────────────────────────────────────────
  const blockMutation = useMutation({
    mutationFn: () => reportService.blockUser(currentProfile?.id),
    onSuccess: () => {
      toast.success('המשתמש נחסם');
      setCurrentIndex((prev) => prev + 1);
    },
    onError: (err) => toast.error(err?.message || 'שגיאה בחסימה. נסה שוב.'),
  });

  const handleRefresh = () => {
    setCurrentIndex(0);
    setProfiles([]);
    refetch();
  };

  // ── loading guard ────────────────────────────────────────────────────────
  if (!myProfile) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isExhausted = !profilesLoading && currentIndex >= profiles.length;

  return (
    <div className="px-4 pt-4">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">גילוי</h1>
        <Sparkles className="w-5 h-5 text-primary" />
      </div>

      {profilesLoading && profiles.length === 0 ? (
        <div className="flex items-center justify-center h-[60vh]">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : isExhausted ? (
        /* ── empty / end-of-list state ───────────────────────────────── */
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center h-[60vh] text-center"
        >
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <Sparkles className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">אין כרגע פרופילים נוספים</h3>
          <p className="text-sm text-muted-foreground mb-6">נסה שוב מאוחר יותר</p>
          <Button onClick={handleRefresh} variant="outline" className="rounded-2xl gap-2">
            <RefreshCw className="w-4 h-4" />
            רענן
          </Button>
        </motion.div>
      ) : (
        /* ── profile cards ───────────────────────────────────────────── */
        <AnimatePresence mode="wait">
          {currentProfile && (
            <motion.div
              key={currentProfile.id ?? currentIndex}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.18 }}
            >
              <div onClick={() => setFullViewProfile(currentProfile)} className="cursor-pointer">
                <ProfileCard profile={currentProfile} commonInterests={commonInterests} />
              </div>
              <ActionButtons
                onPass={(e)      => { e.stopPropagation(); handlePass(); }}
                onLike={(e)      => { e.stopPropagation(); likeMutation.mutate({ type: 'like',      targetProfile: currentProfile }); }}
                onSuperLike={(e) => { e.stopPropagation(); likeMutation.mutate({ type: 'superlike', targetProfile: currentProfile }); }}
                onReport={(e)    => { e.stopPropagation(); setReportOpen(true); }}
                onBlock={(e)     => { e.stopPropagation(); blockMutation.mutate(); }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {currentProfile && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          reportedUserId={currentProfile.id}
        />
      )}

      {fullViewProfile && (
        <ProfileFullView
          profile={fullViewProfile}
          onClose={() => setFullViewProfile(null)}
          onLike={() => {
            setFullViewProfile(null);
            likeMutation.mutate({ type: 'like', targetProfile: fullViewProfile });
          }}
          onPass={() => {
            setFullViewProfile(null);
            handlePass();
          }}
          onSuperLike={() => {
            setFullViewProfile(null);
            likeMutation.mutate({ type: 'superlike', targetProfile: fullViewProfile });
          }}
        />
      )}
    </div>
  );
}
