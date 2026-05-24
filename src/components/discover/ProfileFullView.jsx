import { useState } from "react";
import { X, MapPin, Target, Heart, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { normalizeProfilePrompts } from "@/lib/utils";

const intentLabels = {
  serious:    "למטרת חתונה",
  casual:     "להכיר לאט",
  friendship: "חברות",
  undecided:  "עוד לא בטוח/ה",
};

const chipColors = [
  "bg-pink-500/20 text-pink-300 border-pink-500/30",
  "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  "bg-green-500/20 text-green-300 border-green-500/30",
  "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "bg-orange-500/20 text-orange-300 border-orange-500/30",
];

const AVATAR_GRADIENTS = [
  "from-rose-500 to-pink-600",
  "from-violet-500 to-purple-600",
  "from-sky-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
];

function avatarGradient(name) {
  const code = name?.charCodeAt(0) ?? 0;
  return AVATAR_GRADIENTS[code % AVATAR_GRADIENTS.length];
}

function resolvePhotos(profile) {
  if (Array.isArray(profile.photoUrls) && profile.photoUrls.length > 0) return profile.photoUrls;
  if (profile.mainPhotoUrl) return [profile.mainPhotoUrl];
  return [];
}

function PhotoHeader({ src, name, age, city, onError }) {
  return (
    <div className="relative h-[50vh]">
      <img
        src={src}
        alt={name}
        className="w-full h-full object-cover"
        onError={onError}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-transparent to-transparent" />
      <HeaderText name={name} age={age} city={city} />
    </div>
  );
}

function AvatarHeader({ name, age, city }) {
  const grad = avatarGradient(name);
  return (
    <div className={`relative h-[40vh] flex flex-col items-center justify-center bg-gradient-to-br ${grad}`}>
      <span className="text-8xl font-bold text-white/90 drop-shadow-lg select-none">
        {name?.[0]?.toUpperCase() ?? '?'}
      </span>
      <div className="absolute bottom-4 right-4 left-4">
        <HeaderText name={name} age={age} city={city} />
      </div>
    </div>
  );
}

function HeaderText({ name, age, city }) {
  return (
    <>
      <h2 className="text-2xl font-bold text-white">{name}{age ? `, ${age}` : ''}</h2>
      {city && (
        <div className="flex items-center gap-1.5 text-white/70 text-sm mt-1">
          <MapPin className="w-3.5 h-3.5" />
          <span>{city}</span>
        </div>
      )}
    </>
  );
}

export default function ProfileFullView({ profile, onClose, onLike, onPass, onSuperLike }) {
  if (!profile) return null;

  const photos = resolvePhotos(profile);
  const safePrompts = normalizeProfilePrompts(profile.profilePrompts);
  const [headerFailed, setHeaderFailed] = useState(false);
  const showPhoto = photos.length > 0 && !headerFailed;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/80 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 300 }}
          className="min-h-screen bg-[#1A1A2E] rounded-t-3xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/40 flex items-center justify-center"
          >
            <X className="w-5 h-5 text-white" />
          </button>

          {/* Header — photo or avatar */}
          {showPhoto ? (
            <PhotoHeader
              src={photos[0]}
              name={profile.name}
              age={profile.age}
              city={profile.city}
              onError={() => setHeaderFailed(true)}
            />
          ) : (
            <AvatarHeader name={profile.name} age={profile.age} city={profile.city} />
          )}

          {/* Content */}
          <div className="px-4 py-5 space-y-5">
            {/* Intent */}
            {profile.datingIntent && intentLabels[profile.datingIntent] && (
              <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-3">
                <Target className="w-4 h-4 text-pink-400" />
                <span className="text-white text-sm">{intentLabels[profile.datingIntent]}</span>
              </div>
            )}

            {/* Bio */}
            {profile.bio && (
              <div className="bg-[#242440] rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">קצת עליי</p>
                <p className="text-white text-sm leading-relaxed">{profile.bio}</p>
              </div>
            )}

            {/* Interests */}
            {profile.interests?.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 mb-2">תחומי עניין</p>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, idx) => (
                    <span
                      key={interest}
                      className={`px-3 py-1 rounded-full border text-xs font-medium ${chipColors[idx % chipColors.length]}`}
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Profile prompts */}
            {safePrompts.filter((p) => p.answer).map((p, i) => (
              <div key={i} className="bg-[#242440] rounded-2xl p-4">
                <p className="text-xs text-gray-400 mb-1">{p.question}</p>
                <p className="text-white text-sm">{p.answer}</p>
              </div>
            ))}

            {/* Extra photos — skip ones that already failed as header */}
            {photos.length > 1 && (
              <div className="grid grid-cols-2 gap-2">
                {photos.slice(1).map((url, i) => (
                  <ExtraPhoto key={i} url={url} />
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="sticky bottom-0 bg-[#1A1A2E] border-t border-white/10 px-6 pt-4 pb-24 flex items-center justify-center gap-5">
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={onPass}
              className="w-14 h-14 rounded-full bg-white/10 border-2 border-white/20 flex items-center justify-center"
            >
              <X className="w-6 h-6 text-white" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={onSuperLike}
              className="w-12 h-12 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center"
            >
              <Star className="w-5 h-5 text-purple-300" fill="currentColor" />
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={onLike}
              className="w-16 h-16 rounded-full bg-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/30"
            >
              <Heart className="w-7 h-7 text-white" fill="currentColor" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function ExtraPhoto({ url }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      src={url}
      alt=""
      className="w-full h-40 object-cover rounded-2xl"
      onError={() => setFailed(true)}
    />
  );
}
