import { useState } from "react";
import { Shield, AlertTriangle, Ban, Flag, Heart, Eye, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ReportDialog from "@/components/shared/ReportDialog";
import { useCurrentProfile } from "@/lib/hooks/useCurrentProfile";

const tips = [
  { icon: Phone, title: "אל תשתפו מספר טלפון מוקדם מדי", text: "המתינו עד שתרגישו בנוח לפני שיתוף מידע אישי." },
  { icon: MapPin, title: "פגישה ראשונה — במקום ציבורי", text: "תמיד הפגשו במקום ציבורי ומוכר, ועדכנו חבר/ה." },
  { icon: Eye, title: "שימו לב לסימנים מחשידים", text: "אם מישהו מבקש כסף, לוחץ על פגישה, או מסרב שיחת וידאו — היזהרו." },
  { icon: Heart, title: "סמכו על התחושה שלכם", text: "אם משהו מרגיש לא נכון — סביר שהוא לא. אל תהססו לחסום ולדווח." },
];

export default function Safety() {
  const { data: myProfile } = useCurrentProfile();
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <div className="px-4 pt-4 pb-8">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold">מרכז בטיחות</h1>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/40 rounded-2xl p-5 mb-6">
        <h2 className="font-bold text-base mb-2">הבטיחות שלכם חשובה לנו</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          אנחנו עובדים קשה כדי ליצור סביבה בטוחה ומכבדת. הנה כמה דברים שחשוב לדעת.
        </p>
      </div>

      {/* Tips */}
      <h3 className="font-semibold text-sm mb-3">טיפים להיכרות בטוחה</h3>
      <div className="space-y-3 mb-6">
        {tips.map((tip, i) => {
          const Icon = tip.icon;
          return (
            <div key={i} className="flex gap-3 p-3 rounded-xl bg-card border">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-0.5">{tip.title}</h4>
                <p className="text-xs text-muted-foreground">{tip.text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Community guidelines */}
      <Accordion type="single" collapsible className="mb-6">
        <AccordionItem value="guidelines" className="border rounded-xl px-4">
          <AccordionTrigger className="text-sm font-semibold">כללי קהילה</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground space-y-2">
            <p>• התייחסו לכל אדם בכבוד</p>
            <p>• אל תשלחו תוכן פוגעני או מיני</p>
            <p>• אל תשתפו מידע אישי של אחרים</p>
            <p>• השתמשו בתמונות אמיתיות שלכם</p>
            <p>• דווחו על התנהגות חשודה</p>
            <p>• אל תנסו להטעות או לרמות</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="report" className="border rounded-xl px-4 mt-2">
          <AccordionTrigger className="text-sm font-semibold">איך לדווח על משתמש?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground space-y-2">
            <p>בכל פרופיל ובכל צ׳אט יש כפתור דיווח (דגל). לחצו עליו, בחרו סיבה, ונבדוק את זה בהקדם.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="block" className="border rounded-xl px-4 mt-2">
          <AccordionTrigger className="text-sm font-semibold">איך לחסום משתמש?</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground space-y-2">
            <p>בכל פרופיל ובכל צ׳אט יש כפתור חסימה. משתמש חסום לא יוכל לראות את הפרופיל שלכם או לשלוח הודעות.</p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {/* Action buttons */}
      <div className="space-y-3">
        <Button onClick={() => setReportOpen(true)} variant="outline" className="w-full rounded-xl gap-2 h-11">
          <Flag className="w-4 h-4" />
          דווח על בעיה
        </Button>
      </div>

      <ReportDialog
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        reportedUserId=""
        currentUserId={myProfile?.id || ""}
      />
    </div>
  );
}