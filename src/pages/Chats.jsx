import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import matchService from '@/services/matchService';
import messageService from '@/services/messageService';
import { MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { format } from 'date-fns';

export default function Chats() {
  // Backend: GET /api/matches → array sorted by lastMessageAt descending
  // Each match: { id, isActive, lastMessageAt, otherUser: { id, name, mainPhotoUrl, ... } }
  const { data: matches = [] } = useQuery({
    queryKey: ['chatMatches'],
    queryFn: async () => {
      const data = await matchService.getMatches();
      // Sort by most recently active
      return [...data].sort((a, b) => {
        const dateA = new Date(a.lastMessageAt || a.createdAt || a.created_date || 0);
        const dateB = new Date(b.lastMessageAt || b.createdAt || b.created_date || 0);
        return dateB - dateA;
      });
    },
  });

  return (
    <div className="px-4 pt-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">שידוכים ופגישות</h1>
        <Badge variant="secondary" className="rounded-full">{matches.length}</Badge>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
            <MessageCircle className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">אין שיחות פעילות עדיין</h3>
          <p className="text-sm text-muted-foreground">שיחות ייפתחו רק אחרי שהשדכן יאשר שידוך.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {matches.map((match, i) => {
            const other = match.otherUser;
            if (!other) return null;

            const lastTime = match.lastMessageAt || match.createdAt || match.created_date;
            // lastMessage may be included by the backend in the match object
            const lastMsg = match.lastMessage;

            return (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Link
                  to={`/chat/${match.id}`}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-muted/50 transition"
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                    <img
                      src={other.mainPhotoUrl || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'}
                      alt={other.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm">{other.name}</h3>
                      {lastTime && (
                        <span className="text-[10px] text-muted-foreground">
                          {format(new Date(lastTime), 'HH:mm')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {lastMsg?.text || 'שליחת הודעה ראשונה 👋'}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
