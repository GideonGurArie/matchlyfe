import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const cities = [
  "תל אביב", "ירושלים", "חיפה", "באר שבע", "ראשון לציון",
  "פתח תקווה", "אשדוד", "נתניה", "הרצליה", "רמת גן",
  "חולון", "בני ברק", "רחובות", "אשקלון", "כפר סבא",
  "רעננה", "מודיעין", "אילת", "טבריה", "נצרת", "עכו", "אחר",
];

export default function StepBasicInfo({ data, onChange }) {
  const update = (field, val) => onChange({ ...data, [field]: val });
  const nameIsPrefilled = Boolean(data.name);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">פרטים בסיסיים</h2>
        <p className="text-sm text-muted-foreground">ספר/י לנו קצת על עצמך</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium mb-1.5 block">
            שם פרטי
            {nameIsPrefilled && (
              <span className="text-xs text-muted-foreground font-normal mr-1">(ניתן לשנות)</span>
            )}
          </Label>
          <Input
            value={data.name || ""}
            onChange={(e) => update("name", e.target.value)}
            placeholder="השם שלך"
            className="h-12 rounded-xl"
          />
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">תאריך לידה</Label>
          <Input
            type="date"
            value={data.birthDate || ""}
            onChange={(e) => update("birthDate", e.target.value)}
            max={(() => {
              const d = new Date();
              d.setFullYear(d.getFullYear() - 18);
              return d.toISOString().split('T')[0];
            })()}
            className="h-12 rounded-xl"
          />
          {data.birthDate && getAge(data.birthDate) < 18 && (
            <p className="text-destructive text-xs mt-1">יש להיות בן/בת 18 לפחות כדי להשתמש באפליקציה</p>
          )}
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">מגדר</Label>
          <Select value={data.gender || ""} onValueChange={(v) => update("gender", v)}>
            <SelectTrigger className="h-12 rounded-xl">
              <SelectValue placeholder="בחר/י מגדר" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">גבר</SelectItem>
              <SelectItem value="female">אישה</SelectItem>
              <SelectItem value="other">אחר</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium mb-1.5 block">עיר</Label>
          <Select value={data.city || ""} onValueChange={(v) => update("city", v)}>
            <SelectTrigger className="h-12 rounded-xl">
              <SelectValue placeholder="בחר/י עיר" />
            </SelectTrigger>
            <SelectContent>
              {cities.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function getAge(dateStr) {
  const today = new Date();
  const birth = new Date(dateStr);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}
