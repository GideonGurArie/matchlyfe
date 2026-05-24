import { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff } from 'lucide-react';

export default function StepAccount({ data, onChange }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const update = (field, val) => onChange({ ...data, [field]: val });

  const passwordsMatch = !data.confirmPassword || data.password === data.confirmPassword;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">יצירת חשבון</h2>
        <p className="text-sm text-muted-foreground">הפרטים ישמשו להתחברות לאפליקציה</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium mb-1.5 block">שם פרטי</Label>
          <Input
            value={data.name || ''}
            onChange={(e) => update('name', e.target.value)}
            placeholder="ישראל ישראלי"
            className="h-12 rounded-xl"
          />
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">אימייל</Label>
          <Input
            type="email"
            value={data.email || ''}
            onChange={(e) => update('email', e.target.value)}
            placeholder="your@email.com"
            className="h-12 rounded-xl text-left"
            dir="ltr"
          />
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">סיסמה</Label>
          <div className="relative">
            <Input
              type={showPassword ? 'text' : 'password'}
              value={data.password || ''}
              onChange={(e) => update('password', e.target.value)}
              placeholder="לפחות 8 תווים"
              className="h-12 rounded-xl text-left pr-10"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">אימות סיסמה</Label>
          <div className="relative">
            <Input
              type={showConfirm ? 'text' : 'password'}
              value={data.confirmPassword || ''}
              onChange={(e) => update('confirmPassword', e.target.value)}
              placeholder="הכנס/י שוב את הסיסמה"
              className={`h-12 rounded-xl text-left pr-10 ${
                !passwordsMatch ? 'border-destructive focus-visible:ring-destructive' : ''
              }`}
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {!passwordsMatch && (
            <p className="text-xs text-destructive mt-1">הסיסמאות אינן תואמות</p>
          )}
        </div>
      </div>
    </div>
  );
}
