import { Textarea } from "@/components/ui/textarea";

export default function StepBio({ value, onChange }) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">משפט פתיחה</h2>
        <p className="text-sm text-muted-foreground">כתוב/י קצת על עצמך — זה הדבר הראשון שיראו</p>
      </div>
      <Textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="היי, אני..."
        className="rounded-xl min-h-[120px] resize-none text-base"
        maxLength={300}
      />
      <p className="text-xs text-muted-foreground text-center">{(value || "").length}/300</p>
    </div>
  );
}