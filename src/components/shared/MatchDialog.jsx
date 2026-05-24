import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Compass } from "lucide-react";
import { motion } from "framer-motion";

export default function MatchDialog({ open, onClose, matchedProfile, onChat, onContinue }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent dir="rtl" className="rounded-3xl max-w-sm mx-auto text-center border-0 bg-gradient-to-b from-primary/10 to-background p-8">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mx-auto mb-4"
        >
          <Heart className="w-10 h-10 text-primary" fill="currentColor" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="text-2xl font-bold mb-2">יש התאמה חדשה! 🎉</h2>
          {matchedProfile && (
            <p className="text-muted-foreground mb-6">
              את/ה ו{matchedProfile.name} עשיתם לייק אחד לשני
            </p>
          )}

          <div className="space-y-3">
            <Button onClick={onChat} className="w-full h-12 rounded-2xl text-base font-semibold gap-2">
              <MessageCircle className="w-5 h-5" />
              שלח/י הודעה
            </Button>
            <Button variant="outline" onClick={onContinue} className="w-full h-12 rounded-2xl text-base font-semibold gap-2">
              <Compass className="w-5 h-5" />
              המשך לגלות
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}