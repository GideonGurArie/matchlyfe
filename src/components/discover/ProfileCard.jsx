import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { MapPin, Target } from "lucide-react";
import { motion } from "framer-motion";
import { normalizeProfilePrompts } from "@/lib/utils";

const intentLabels = {
  serious:    "למטרת חתונה",
  casual:     "להכיר לאט",
  friendship: "חברות",
  undecided:  "עוד לא בטוח/ה",
};

// Pick the best available image URL — returns null if none exist
function resolveImageUrl(profile) {
  if (profile.mainPhotoUrl) return profile.mainPhotoUrl;
  if (Array.isArray(profile.photoUrls) && profile.photoUrls.length > 0) return profile.photoUrls[0];
  return null;
}

// Soft bg colors for avatar fallback — rotate by first char code so it's stable per user
const AVATAR_COLORS = [
  "from-rose-400 to-pink-500",
  "from-violet-400 to-purple-500",
  "from-sky-400 to-blue-500",
  "from-emerald-400 to-teal-500",
  "from-amber-400 to-orange-500",
];
function avatarColor(name) {
  const code = name?.charCodeAt(0) ?? 0;
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

// ─── Photo-mode card ──────────────────────────────────────────────────────────
// Full-bleed image with gradient overlay and white text. Only rendered when an
// image URL is known and has not errored.

function PhotoCard({ profile, photos, commonInterests }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const safePrompts = normalizeProfilePrompts(profile?.profilePrompts);

  if (imgFailed) {
    return <TextCard profile={profile} commonInterests={commonInterests} />;
  }

  const nextPhoto = () => setPhotoIndex((i) => Math.min(i + 1, photos.length - 1));
  const prevPhoto = () => setPhotoIndex((i) => Math.max(i - 1, 0));

  return (
    <div className="relative rounded-3xl overflow-hidden bg-card shadow-lg aspect-[3/4] max-h-[65vh]">
      {/* Photo */}
      <div className="absolute inset-0">
        <img
          src={photos[photoIndex]}
          alt={profile.name}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
        {/* Tap zones for prev/next */}
        <div className="absolute inset-0 flex">
          <div className="w-1/2 h-full" onClick={prevPhoto} />
          <div className="w-1/2 h-full" onClick={nextPhoto} />
        </div>
        {/* Photo indicators */}
        {photos.length > 1 && (
          <div className="absolute top-3 left-3 right-3 flex gap-1">
            {photos.map((_, i) => (
              <div
                key={i}
                className={`h-0.5 flex-1 rounded-full transition-all ${
                  i === photoIndex ? "bg-white" : "bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent pointer-events-none" />

      {/* Text content — over gradient */}
      <div className="absolute bottom-0 left-0 right-0 p-5 text-white space-y-2.5 pointer-events-none">
        <div>
          <h3 className="text-2xl font-bold drop-shadow-sm">
            {profile.name}{profile.age ? `, ${profile.age}` : ''}
          </h3>
          {profile.city && (
            <div className="flex items-center gap-1.5 text-white/85 text-sm mt-1">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{profile.city}</span>
            </div>
          )}
        </div>

        {profile.datingIntent && intentLabels[profile.datingIntent] && (
          <div className="flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-white/70 flex-shrink-0" />
            <span className="text-sm text-white/85">{intentLabels[profile.datingIntent]}</span>
          </div>
        )}

        {commonInterests.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {commonInterests.slice(0, 4).map((interest) => (
              <Badge key={interest} className="bg-white/20 text-white border-0 text-xs backdrop-blur-sm">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {safePrompts.length > 0 && safePrompts[0].answer && (
          <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3">
            {safePrompts[0].question && (
              <p className="text-[11px] text-white/60 mb-1 leading-tight">
                {safePrompts[0].question}
              </p>
            )}
            <p className="text-sm leading-snug">{safePrompts[0].answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Text-mode card ───────────────────────────────────────────────────────────
// No image available (or image failed). Renders a clean card with avatar initial
// and profile details in dark text on a light background.

function TextCard({ profile, commonInterests }) {
  const grad = avatarColor(profile.name);
  const safePrompts = normalizeProfilePrompts(profile?.profilePrompts);

  return (
    <div className="rounded-3xl overflow-hidden bg-card shadow-lg aspect-[3/4] max-h-[65vh] flex flex-col">
      {/* Avatar header */}
      <div className={`flex-shrink-0 flex items-center justify-center bg-gradient-to-br ${grad} h-[45%]`}>
        <span className="text-7xl font-bold text-white/90 drop-shadow-sm select-none">
          {profile.name?.[0]?.toUpperCase() ?? '?'}
        </span>
      </div>

      {/* Details */}
      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-card" dir="rtl">
        <div>
          <h3 className="text-xl font-bold text-foreground">
            {profile.name}{profile.age ? `, ${profile.age}` : ''}
          </h3>
          {profile.city && (
            <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-1">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{profile.city}</span>
            </div>
          )}
        </div>

        {profile.datingIntent && intentLabels[profile.datingIntent] && (
          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
            <Target className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{intentLabels[profile.datingIntent]}</span>
          </div>
        )}

        {profile.bio && (
          <p className="text-sm text-foreground leading-relaxed line-clamp-3">{profile.bio}</p>
        )}

        {commonInterests.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {commonInterests.slice(0, 5).map((interest) => (
              <Badge key={interest} variant="secondary" className="text-xs">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {profile.interests?.length > 0 && commonInterests.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.interests.slice(0, 5).map((interest) => (
              <Badge key={interest} variant="secondary" className="text-xs">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {safePrompts.filter((p) => p.answer).map((p, i) => (
          <div key={i} className="bg-muted rounded-xl p-3">
            {p.question && <p className="text-xs text-muted-foreground mb-0.5">{p.question}</p>}
            <p className="text-sm text-foreground">{p.answer}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Public component ─────────────────────────────────────────────────────────

export default function ProfileCard({ profile, commonInterests = [] }) {
  const mainUrl = resolveImageUrl(profile);

  // Build photo list only from real URLs (no hardcoded fallback)
  const photos = (() => {
    if (Array.isArray(profile.photoUrls) && profile.photoUrls.length > 0) return profile.photoUrls;
    if (mainUrl) return [mainUrl];
    return [];
  })();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {photos.length > 0 ? (
        <PhotoCard profile={profile} photos={photos} commonInterests={commonInterests} />
      ) : (
        <TextCard profile={profile} commonInterests={commonInterests} />
      )}
    </motion.div>
  );
}
