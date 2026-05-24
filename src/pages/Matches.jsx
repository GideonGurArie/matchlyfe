import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import matchService from '@/services/matchService';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function Matches() {
  const queryClient = useQueryClient();

  // Backend: GET /api/matches → array of match objects
  // Expected shape: { id, isActive, lastMessageAt, otherUser: { id, name, age, city, mainPhotoUrl } }
  const { data: matches = [] } = useQuery({
    queryKey: ['matches'],
    queryFn: matchService.getMatches,
  });

  const removeMutation = useMutation({
    mutationFn: (matchId) => matchService.deleteMatch(matchId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('השידוך הוסר');
    },
    onError: (err) => {
      toast.error(err?.message || 'שגיאה בהסרת השידוך.');
    },
  });

  return (
    <div className="px-4 pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">שידוכים שאושרו</h1>
        <Badge variant="secondary" className="rounded-full">{matches.length}</Badge>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Heart className="w-7 h-7 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-2">עדיין אין שידוכים שאושרו</h3>
          <p className="text-sm text-muted-foreground">הלייקים שלך נשלחים לבדיקת השדכן</p>
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((match, i) => {
            // Backend embeds other user in match.otherUser
            const other = match.otherUser;
            if (!other) return null;

            const lastTime = match.lastMessageAt || match.createdAt || match.created_date;

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border hover:shadow-sm transition"
              >
                <Link to={`/chat/${match.id}`} className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0">
                    <img
                      src={other.mainPhotoUrl || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'}
                      alt={other.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm truncate">{other.name}{other.age ? `, ${other.age}` : ''}</h3>
                    <p className="text-xs text-muted-foreground truncate">{other.city}</p>
                    {lastTime && (
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {format(new Date(lastTime), 'dd/MM HH:mm')}
                      </p>
                    )}
                  </div>
                  <MessageCircle className="w-5 h-5 text-primary flex-shrink-0" />
                </Link>
                <button
                  onClick={() => removeMutation.mutate(match.id)}
                  className="p-2 rounded-xl hover:bg-destructive/10 transition"
                >
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
