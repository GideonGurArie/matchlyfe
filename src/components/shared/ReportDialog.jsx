import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import reportService from '@/services/reportService';
import { toast } from 'sonner';

const reasons = [
  { value: 'fake_profile', label: 'פרופיל מזויף' },
  { value: 'disrespectful', label: 'הודעות לא מכבדות' },
  { value: 'harassment', label: 'הטרדה' },
  { value: 'inappropriate_photo', label: 'תמונה לא מתאימה' },
  { value: 'other', label: 'אחר' },
];

// currentUserId prop is no longer needed — backend reads user from JWT
export default function ReportDialog({ open, onClose, reportedUserId }) {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true);
    try {
      // Backend: POST /api/reports
      await reportService.createReport(reportedUserId, reason, description);
      toast.success('הדיווח נשלח. תודה שעזרת לנו לשמור על קהילה בטוחה.');
      setReason('');
      setDescription('');
      onClose();
    } catch (err) {
      toast.error(err?.message || 'שגיאה בשליחת הדיווח. נסה שוב.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent dir="rtl" className="rounded-2xl max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle>דיווח על משתמש</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <RadioGroup value={reason} onValueChange={setReason} className="space-y-2">
            {reasons.map((r) => (
              <div key={r.value} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-muted/50 transition cursor-pointer">
                <RadioGroupItem value={r.value} id={r.value} />
                <Label htmlFor={r.value} className="cursor-pointer flex-1">{r.label}</Label>
              </div>
            ))}
          </RadioGroup>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="פרטים נוספים (לא חובה)"
            className="rounded-xl"
          />
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} className="rounded-xl">ביטול</Button>
          <Button onClick={handleSubmit} disabled={!reason || submitting} className="rounded-xl">שלח דיווח</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
