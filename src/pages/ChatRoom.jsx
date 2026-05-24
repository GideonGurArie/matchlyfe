import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import matchService from '@/services/matchService';
import messageService from '@/services/messageService';
import reportService from '@/services/reportService';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Send, Flag, Ban, Trash2, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import ReportDialog from '@/components/shared/ReportDialog';
import { toast } from 'sonner';

export default function ChatRoom() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { matchId } = useParams();
  const { data: myProfile } = useCurrentProfile();
  const [text, setText] = useState('');
  const [reportOpen, setReportOpen] = useState(false);
  const messagesEndRef = useRef(null);

  // Find the current match from the cached matches list
  // Backend: GET /api/matches → [{ id, otherUser, isActive, ... }]
  const { data: matches = [] } = useQuery({
    queryKey: ['matches'],
    queryFn: matchService.getMatches,
  });

  const match = useMemo(() => matches.find((m) => m.id === matchId), [matches, matchId]);
  const otherProfile = match?.otherUser ?? null;

  // Backend: GET /api/matches/:matchId/messages → [{ id, senderId, text, isRead, createdAt }]
  const { data: messages = [] } = useQuery({
    queryKey: ['messages', matchId],
    queryFn: () => messageService.getMessages(matchId),
    enabled: !!matchId,
    refetchInterval: 3000, // Poll for new messages every 3s
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMutation = useMutation({
    mutationFn: () => messageService.sendMessage(matchId, text),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey: ['messages', matchId] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['chatMatches'] });
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה בשליחת ההודעה.');
    },
  });

  const blockMutation = useMutation({
    mutationFn: async () => {
      // Block user — backend should also deactivate the match
      await reportService.blockUser(otherProfile?.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('המשתמש נחסם');
      navigate('/chats');
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה בחסימה.');
    },
  });

  const removeMatchMutation = useMutation({
    mutationFn: () => matchService.deleteMatch(matchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('ההתאמה הוסרה');
      navigate('/chats');
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה בהסרת ההתאמה.');
    },
  });

  // Normalize the timestamp field — backend may use createdAt or created_date
  const getTimestamp = (msg) => msg.createdAt || msg.created_date || msg.timestamp;

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-3 border-b bg-card">
        <button onClick={() => navigate('/chats')} className="p-1.5 rounded-lg hover:bg-muted transition">
          <ArrowRight className="w-5 h-5" />
        </button>
        {otherProfile && (
          <div className="flex items-center gap-2.5 flex-1">
            <div className="w-9 h-9 rounded-full overflow-hidden">
              <img
                src={otherProfile.mainPhotoUrl || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-sm">{otherProfile.name}</span>
          </div>
        )}
        <div className="flex gap-1">
          <button onClick={() => setReportOpen(true)} className="p-2 rounded-lg hover:bg-muted transition">
            <Flag className="w-4 h-4 text-muted-foreground" />
          </button>
          <button onClick={() => blockMutation.mutate()} className="p-2 rounded-lg hover:bg-muted transition">
            <Ban className="w-4 h-4 text-muted-foreground" />
          </button>
          <button onClick={() => removeMatchMutation.mutate()} className="p-2 rounded-lg hover:bg-muted transition">
            <Trash2 className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Safety notice */}
      <div className="flex items-center gap-2 mx-4 mt-3 p-2.5 rounded-xl bg-accent/60 text-xs text-accent-foreground">
        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
        <span>שמרו על שיחה מכבדת. אל תשתפו פרטים אישיים מוקדם מדי.</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 pb-20">
        {messages.map((msg) => {
          // Compare senderId against my profile id to determine message direction
          const isMine = msg.senderId === myProfile?.id;
          const ts = getTimestamp(msg);
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                isMine
                  ? 'bg-primary text-primary-foreground rounded-bl-md'
                  : 'bg-muted text-foreground rounded-br-md'
              }`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
                {ts && (
                  <p className={`text-[10px] mt-1 ${isMine ? 'text-primary-foreground/60' : 'text-muted-foreground'}`}>
                    {format(new Date(ts), 'HH:mm')}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="fixed bottom-0 left-0 right-0 p-3 bg-card border-t">
        <div className="flex gap-2 max-w-lg mx-auto">
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="כתוב/י הודעה..."
            className="flex-1 h-11 rounded-2xl"
            onKeyDown={(e) => e.key === 'Enter' && text.trim() && sendMutation.mutate()}
          />
          <Button
            onClick={() => text.trim() && sendMutation.mutate()}
            disabled={!text.trim() || sendMutation.isPending}
            className="h-11 w-11 rounded-2xl p-0"
          >
            <Send className="w-4.5 h-4.5" />
          </Button>
        </div>
      </div>

      {otherProfile && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          reportedUserId={otherProfile.id}
        />
      )}
    </div>
  );
}
