import { Heart, Clock, Users, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";

const options = [
  { value: "serious",    label: "למטרת חתונה",      icon: Heart,        color: "text-primary" },
  { value: "casual",     label: "להכיר לאט",         icon: Clock,        color: "text-accent-foreground" },
  { value: "friendship", label: "חברות",              icon: Users,        color: "text-chart-3" },
  { value: "undecided",  label: "לא בטוח/ה עדיין",   icon: HelpCircle,   color: "text-muted-foreground" },
];

export default function StepIntent({ value, onChange }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">מה את/ה מחפש/ת?</h2>
        <p className="text-sm text-muted-foreground">אין תשובה נכונה או לא נכונה</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {options.map((opt, i) => {
          const Icon = opt.icon;
          const selected = value === opt.value;
          return (
            <motion.button
              key={opt.value}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onChange(opt.value)}
              className={`flex flex-col items-center gap-2 p-5 rounded-2xl border-2 transition-all ${
                selected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-muted-foreground/30"
              }`}
            >
              <Icon className={`w-7 h-7 ${selected ? "text-primary" : opt.color}`} />
              <span className={`text-sm font-medium ${selected ? "text-primary" : ""}`}>{opt.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}