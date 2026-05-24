import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';
import userService from '@/services/userService';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import StepAccount   from '@/components/onboarding/StepAccount';
import StepBasicInfo from '@/components/onboarding/StepBasicInfo';
import StepIntent    from '@/components/onboarding/StepIntent';
import StepInterests from '@/components/onboarding/StepInterests';
import StepBio       from '@/components/onboarding/StepBio';
import StepPrompts   from '@/components/onboarding/StepPrompts';
import StepPhotos    from '@/components/onboarding/StepPhotos';

// Step indices in the FULL 7-step list
const S_ACCOUNT   = 0;
const S_BASIC     = 1;
const S_INTENT    = 2;
const S_INTERESTS = 3;
const S_BIO       = 4;
const S_PROMPTS   = 5;
const S_PHOTOS    = 6;

function getAge(dateStr) {
  if (!dateStr) return 0;
  const today = new Date();
  const birth = new Date(dateStr);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

export default function Onboarding() {
  const navigate      = useNavigate();
  const queryClient   = useQueryClient();
  const { user, isAuthenticated, isLoadingAuth, register } = useAuth();
  const { data: profile } = useCurrentProfile();

  const [loading, setLoading]   = useState(false);
  const [step, setStep]         = useState(null);   // null = waiting for auth to resolve
  const [firstStep, setFirstStep] = useState(S_ACCOUNT);

  const [data, setData] = useState({
    // Account (step 0 — new users only)
    name: '', email: '', password: '', confirmPassword: '',
    // Profile
    birthDate: '', gender: '', city: '',
    datingIntent: '', interests: [], bio: '', profilePrompts: [],
    // Photos (File objects — uploaded at final submit)
    photoFiles: [], mainPhotoIndex: 0,
  });

  // Once auth resolves: set first step and prefill name for returning users
  useEffect(() => {
    if (!isLoadingAuth && step === null) {
      const start = isAuthenticated ? S_BASIC : S_ACCOUNT;
      setFirstStep(start);
      setStep(start);
      if (isAuthenticated && user?.name) {
        setData((prev) => ({ ...prev, name: user.name }));
      }
    }
  }, [isLoadingAuth, isAuthenticated, step, user]);

  // Already-onboarded users should not reach this page
  useEffect(() => {
    if (profile?.onboardingComplete) {
      navigate('/discover', { replace: true });
    }
  }, [profile, navigate]);

  // ── loading guard ──────────────────────────────────────────────
  if (isLoadingAuth || step === null) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const totalSteps  = S_PHOTOS - firstStep + 1;         // 7 new / 6 returning
  const displayStep = step - firstStep;                  // 0-based for the progress bar

  // ── step validation ────────────────────────────────────────────
  const canNext = () => {
    switch (step) {
      case S_ACCOUNT:
        return (
          data.name.trim().length >= 2 &&
          isValidEmail(data.email) &&
          data.password.length >= 8 &&
          data.password === data.confirmPassword
        );
      case S_BASIC:
        return !!data.birthDate && getAge(data.birthDate) >= 18 && !!data.gender && !!data.city;
      case S_INTENT:
        return !!data.datingIntent;
      case S_INTERESTS:
        return data.interests.length >= 3;
      case S_BIO:
        return !!(data.bio && data.bio.length >= 10);
      case S_PROMPTS:
        return true;
      case S_PHOTOS:
        return data.photoFiles.length >= 1;
      default:
        return false;
    }
  };

  // ── final submit ───────────────────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    try {
      // 1. Register (new users only) — sets token in localStorage + updates auth context
      if (!isAuthenticated) {
        await register({
          name:     data.name.trim(),
          email:    data.email.trim(),
          password: data.password,
        });
      }

      // 2. Upload photos (token is now available in localStorage)
      const uploadedUrls = [];
      for (const file of data.photoFiles) {
        try {
          const res = await userService.uploadPhoto(file);
          const url = res?.url || res?.fileUrl || res?.file_url;
          if (url) uploadedUrls.push(url);
        } catch {
          // Non-fatal: skip failed photo, continue
        }
      }

      // 3. Complete profile
      await userService.completeOnboarding({
        name:          data.name.trim() || user?.name,
        birthDate:     data.birthDate   || undefined,
        gender:        data.gender      || undefined,
        city:          data.city        || undefined,
        region:        data.city        || undefined,
        datingIntent:  data.datingIntent || undefined,
        interests:     data.interests.length  ? data.interests  : undefined,
        bio:           data.bio         || undefined,
        profilePrompts: data.profilePrompts.length ? data.profilePrompts : undefined,
        photoUrls:     uploadedUrls.length ? uploadedUrls : undefined,
        mainPhotoUrl:  uploadedUrls[data.mainPhotoIndex] ?? uploadedUrls[0] ?? undefined,
      });

      queryClient.invalidateQueries({ queryKey: ['currentProfile'] });
      toast.success('הפרופיל נוצר בהצלחה!');
      navigate('/discover');
    } catch (err) {
      toast.error(err?.message || 'שגיאה. נסה שוב.');
      // If registration failed, jump back to account step so user can fix credentials
      if (!isAuthenticated) setStep(S_ACCOUNT);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step < S_PHOTOS) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  // ── step renderer ──────────────────────────────────────────────
  const update = (field, val) => setData((prev) => ({ ...prev, [field]: val }));
  const merge  = (partial)    => setData((prev) => ({ ...prev, ...partial }));

  const renderStep = () => {
    switch (step) {
      case S_ACCOUNT:
        return <StepAccount   data={data} onChange={merge} />;
      case S_BASIC:
        return <StepBasicInfo data={data} onChange={merge} />;
      case S_INTENT:
        return <StepIntent    value={data.datingIntent} onChange={(v) => update('datingIntent', v)} />;
      case S_INTERESTS:
        return <StepInterests value={data.interests}    onChange={(v) => update('interests', v)} />;
      case S_BIO:
        return <StepBio       value={data.bio}          onChange={(v) => update('bio', v)} />;
      case S_PROMPTS:
        return <StepPrompts   value={data.profilePrompts} onChange={(v) => update('profilePrompts', v)} />;
      case S_PHOTOS:
        return (
          <StepPhotos
            photoFiles={data.photoFiles}
            mainPhotoIndex={data.mainPhotoIndex}
            onFilesChange={(files) => update('photoFiles', files)}
            onMainPhotoIndexChange={(idx) => update('mainPhotoIndex', idx)}
          />
        );
      default:
        return null;
    }
  };

  // ── render ─────────────────────────────────────────────────────
  return (
    <div dir="rtl" className="min-h-screen bg-background font-heebo flex flex-col">

      {/* Header with progress */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          {step > firstStep ? (
            <button
              onClick={() => setStep(step - 1)}
              className="p-2 rounded-xl hover:bg-muted transition"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-9" />
          )}
          <span className="text-sm text-muted-foreground">
            {displayStep + 1} / {totalSteps}
          </span>
          <div className="w-9" />
        </div>
        <Progress
          value={((displayStep + 1) / totalSteps) * 100}
          className="h-1.5 rounded-full"
        />
      </div>

      {/* Step content */}
      <div className="flex-1 px-5 py-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CTA button */}
      <div className="p-5 pb-8">
        <Button
          onClick={handleNext}
          disabled={!canNext() || loading}
          className="w-full h-12 rounded-2xl text-base font-semibold"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
          ) : step === S_PHOTOS ? 'סיום והתחלה' : 'המשך'}
        </Button>
      </div>
    </div>
  );
}
