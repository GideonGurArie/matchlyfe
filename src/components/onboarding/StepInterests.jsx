import { motion } from "framer-motion";

const allInterests = [
  "טיולים", "ספורט", "בישול", "מוזיקה", "קריאה", "צילום",
  "יוגה", "ריקוד", "אומנות", "טכנולוגיה", "נסיעות", "קולנוע",
  "גיימינג", "אופנה", "טבע", "כושר", "מדיטציה", "בעלי חיים",
  "התנדבות", "יזמות", "קומדיה", "פודקאסטים",
];

export default function StepInterests({ value = [], onChange }) {
  const toggle = (interest) => {
    if (value.includes(interest)) {
      onChange(value.filter((i) => i !== interest));
    } else if (value.length < 8) {
      onChange([...value, interest]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">תחומי עניין</h2>
        <p className="text-sm text-muted-foreground">בחר/י עד 8 תחומים שמעניינים אותך</p>
      </div>
      <div className="flex flex-wrap gap-2 justify-center">
        {allInterests.map((interest, i) => {
          const selected = value.includes(interest);
          return (
            <motion.button
              key={interest}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.02 }}
              onClick={() => toggle(interest)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selected
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {interest}
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground">{value.length}/8 נבחרו</p>
    </div>
  );
}