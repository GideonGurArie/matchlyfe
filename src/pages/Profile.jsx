import { useState } from 'react';
import { normalizeProfilePrompts } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import userService from '@/services/userService';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Camera, LogOut, Trash2, User, Pencil, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

const intentLabels = {
  serious: 'למטרת חתונה',
  slow: 'להכיר לאט',
  friendship: 'חברות',
  unsure: 'לא בטוח/ה עדיין',
};

const allInterests = [
  'טיולים', 'ספורט', 'בישול', 'מוזיקה', 'קריאה', 'צילום',
  'יוגה', 'ריקוד', 'אומנות', 'טכנולוגיה', 'נסיעות', 'קולנוע',
  'גיימינג', 'אופנה', 'טבע', 'כושר', 'מדיטציה', 'בעלי חיים',
];

const chipColors = [
  'border-pink-500 text-pink-400',
  'border-yellow-400 text-yellow-300',
  'border-green-400 text-green-300',
  'border-cyan-400 text-cyan-300',
  'border-purple-400 text-purple-300',
  'border-orange-400 text-orange-300',
];

export default function Profile() {
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const { data: profile, isLoading } = useCurrentProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const startEdit = () => {
    setForm({ ...profile });
    setEditing(true);
  };

  const saveMutation = useMutation({
    mutationFn: (data) => userService.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentProfile'] });
      toast.success('הפרופיל עודכן!');
      setEditing(false);
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה בשמירת הפרופיל.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => userService.updateMe({ isActive: false, isHidden: true }),
    onSuccess: async () => {
      toast.success('החשבון נמחק');
      await logout();
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה במחיקת החשבון.');
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      // Backend: POST /api/users/photos → { url: "..." }
      const result = await userService.uploadPhoto(file);
      const url = result.url || result.fileUrl || result.file_url;
      if (!url) throw new Error('לא התקבלה כתובת תמונה');
      const photos = [...(form.photoUrls || []), url];
      setForm({ ...form, photoUrls: photos, mainPhotoUrl: form.mainPhotoUrl || url });
    } catch (err) {
      toast.error(err?.message || 'שגיאה בהעלאת התמונה.');
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const toggleInterest = (interest) => {
    const current = form.interests || [];
    if (current.includes(interest)) {
      setForm({ ...form, interests: current.filter((i) => i !== interest) });
    } else if (current.length < 8) {
      setForm({ ...form, interests: [...current, interest] });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#1A1A2E]">
        <div className="w-6 h-6 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return <div className="flex items-center justify-center h-screen bg-[#1A1A2E] text-gray-400">לא נמצא פרופיל</div>;
  }

  const safeProfilePrompts = normalizeProfilePrompts(profile.profilePrompts);

  return (
    <div dir="rtl" className="min-h-screen bg-[#1A1A2E] text-white font-heebo pb-8">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <h1 className="text-lg font-bold text-white">הפרופיל שלי</h1>
        {!editing ? (
          <button
            onClick={startEdit}
            className="px-4 py-1.5 rounded-full border border-pink-500 text-pink-400 text-sm font-medium"
          >
            עריכה
          </button>
        ) : (
          <button
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
            className="px-4 py-1.5 rounded-full bg-pink-500 text-white text-sm font-medium"
          >
            {saveMutation.isPending ? 'שומר...' : 'שמירה'}
          </button>
        )}
      </div>

      {/* Profile Photo */}
      <div className="mx-3 rounded-2xl overflow-hidden relative" style={{ height: '420px' }}>
        <img
          src={profile.mainPhotoUrl || 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=600&fit=crop'}
          alt={profile.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E] via-[#1A1A2E]/30 to-transparent" />

        <div className="absolute top-3 right-3 left-3 flex justify-between items-center">
          <User className="w-6 h-6 text-pink-400" />
          <div className="flex gap-3">
            <Pencil className="w-5 h-5 text-pink-400" />
            <Settings className="w-5 h-5 text-pink-400" />
          </div>
        </div>

        {editing && (
          <label className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/20">
            <div className="bg-black/50 rounded-full p-3">
              {uploadingPhoto ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Camera className="w-6 h-6 text-white" />
              )}
            </div>
            <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
          </label>
        )}

        <div className="absolute bottom-4 right-4 left-4">
          <p className="text-2xl font-bold text-pink-400">{profile.name}{profile.age ? `, ${profile.age}` : ''}</p>
          <p className="text-sm text-gray-300">{profile.city || 'פתח תקווה'}</p>
        </div>
      </div>

      {!editing ? (
        <div className="px-4 mt-5 space-y-5">
          {profile.datingIntent && (
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-1">מטרת היכרות</p>
              <p className="text-white font-medium">{intentLabels[profile.datingIntent]}</p>
            </div>
          )}

          {profile.interests?.length > 0 && (
            <div className="text-right">
              <p className="text-xs text-gray-400 mb-2">תחומי עניין</p>
              <div className="flex flex-wrap gap-2 justify-end">
                {profile.interests.map((interest, idx) => (
                  <span
                    key={interest}
                    className={`px-3 py-1 rounded-full border text-xs font-medium ${chipColors[idx % chipColors.length]}`}
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {safeProfilePrompts.filter((p) => p.answer).map((p, i) => (
            <div key={i} className="bg-[#242440] rounded-2xl p-4 text-right">
              <p className="text-xs text-gray-400 mb-1">{p.question}</p>
              <p className="text-white text-sm">{p.answer}</p>
            </div>
          ))}

          {profile.bio && (
            <div className="bg-[#242440] rounded-2xl p-4 text-right">
              <p className="text-xs text-gray-400 mb-1">קצת עליי</p>
              <p className="text-white text-sm">{profile.bio}</p>
            </div>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => saveMutation.mutate({ ...profile, showOnlyToMatching: !profile.showOnlyToMatching })}
              className="flex-1 py-3 rounded-full bg-pink-500 text-white font-bold text-sm"
            >
              {intentLabels[profile.datingIntent] || 'קשר רציני'}
            </button>
            <button
              onClick={() => saveMutation.mutate({ ...profile, hideExactCity: !profile.hideExactCity })}
              className="flex-1 py-3 rounded-full bg-pink-500 text-white font-bold text-sm"
            >
              {profile.hideExactCity ? 'הצג עיר מדויקת' : 'הסתר עיר מדויקת'}
            </button>
          </div>

          <div className="pt-4 space-y-3">
            <button
              onClick={logout}
              className="flex items-center gap-2 text-gray-400 text-sm w-full justify-center py-2"
            >
              <LogOut className="w-4 h-4" />
              התנתקות
            </button>
            <button
              onClick={() => setDeleteDialog(true)}
              className="flex items-center gap-2 text-red-400 text-sm w-full justify-center py-2"
            >
              <Trash2 className="w-4 h-4" />
              מחיקת חשבון
            </button>
          </div>
        </div>
      ) : (
        <div className="px-4 mt-5 space-y-5">
          <div>
            <Label className="text-sm mb-1.5 block text-gray-300">שם</Label>
            <Input
              value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-xl h-11 bg-[#242440] border-[#3a3a5c] text-white"
            />
          </div>
          <div>
            <Label className="text-sm mb-1.5 block text-gray-300">Bio</Label>
            <Textarea
              value={form.bio || ''}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="rounded-xl bg-[#242440] border-[#3a3a5c] text-white"
              maxLength={300}
            />
          </div>
          <div>
            <Label className="text-sm mb-1.5 block text-gray-300">מטרת היכרות</Label>
            <Select value={form.datingIntent || ''} onValueChange={(v) => setForm({ ...form, datingIntent: v })}>
              <SelectTrigger className="rounded-xl h-11 bg-[#242440] border-[#3a3a5c] text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#242440] border-[#3a3a5c] text-white">
                {Object.entries(intentLabels).map(([k, v]) => (
                  <SelectItem key={k} value={k} className="text-white">{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-sm mb-2 block text-gray-300">תחומי עניין</Label>
            <div className="flex flex-wrap gap-2">
              {allInterests.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    form.interests?.includes(interest)
                      ? 'bg-pink-500 border-pink-500 text-white'
                      : 'bg-transparent border-[#3a3a5c] text-gray-300'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <Switch
                checked={form.hideExactCity || false}
                onCheckedChange={(v) => setForm({ ...form, hideExactCity: v })}
              />
              <Label className="text-sm text-gray-300">הסתר עיר מדויקת</Label>
            </div>
            <div className="flex items-center justify-between">
              <Switch
                checked={form.showOnlyToMatching || false}
                onCheckedChange={(v) => setForm({ ...form, showOnlyToMatching: v })}
              />
              <Label className="text-sm text-gray-300">הצג רק למשתמשים מתאימים</Label>
            </div>
          </div>
        </div>
      )}

      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent dir="rtl" className="rounded-2xl max-w-sm bg-[#242440] border-[#3a3a5c] text-white">
          <DialogHeader>
            <DialogTitle className="text-white">מחיקת חשבון</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-400">האם בטוח שברצונך למחוק את החשבון? לא ניתן לבטל פעולה זו.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteDialog(false)} className="rounded-xl border-[#3a3a5c] text-white">ביטול</Button>
            <Button variant="destructive" onClick={() => deleteMutation.mutate()} className="rounded-xl">מחק חשבון</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
