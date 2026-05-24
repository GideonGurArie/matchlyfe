import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const prompts = [
  "משהו שתמיד מצחיק אותי...",
  "יום מושלם בשבילי הוא...",
  "חשוב לי בקשר...",
];

export default function StepPrompts({ value = [], onChange }) {
  const update = (index, answer) => {
    const updated = [...prompts.map((q, i) => ({
      question: q,
      answer: value[i]?.answer || "",
    }))];
    updated[index].answer = answer;
    onChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">ספר/י על עצמך</h2>
        <p className="text-sm text-muted-foreground">זה מה שאנשים יראו בפרופיל שלך</p>
      </div>

      <div className="space-y-5">
        {prompts.map((prompt, i) => (
          <div key={i}>
            <Label className="text-sm font-semibold mb-1.5 block text-foreground">
              {prompt}
            </Label>
            <Textarea
              value={value[i]?.answer || ""}
              onChange={(e) => update(i, e.target.value)}
              placeholder="כתוב/י כאן..."
              className="rounded-xl min-h-[80px] resize-none"
              maxLength={200}
            />
          </div>
        ))}
      </div>
    </div>
  );
}