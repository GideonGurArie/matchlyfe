import { X, Heart, Star, Flag, Ban } from "lucide-react";
import { motion } from "framer-motion";

export default function ActionButtons({ onPass, onLike, onSuperLike, onReport, onBlock }) {
  return (
    <div className="flex items-center justify-center gap-4 py-4">
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onPass}
        className="w-14 h-14 rounded-full bg-card border-2 border-border flex items-center justify-center shadow-sm hover:border-muted-foreground/30 transition"
      >
        <X className="w-6 h-6 text-muted-foreground" />
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onSuperLike}
        className="w-12 h-12 rounded-full bg-accent border-2 border-accent flex items-center justify-center shadow-sm transition"
      >
        <Star className="w-5 h-5 text-accent-foreground" fill="currentColor" />
      </motion.button>

      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={onLike}
        className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 transition hover:bg-primary/90"
      >
        <Heart className="w-7 h-7 text-primary-foreground" fill="currentColor" />
      </motion.button>

      <div className="flex gap-2">
        <button onClick={onReport} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <Flag className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
        <button onClick={onBlock} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <Ban className="w-3.5 h-3.5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}