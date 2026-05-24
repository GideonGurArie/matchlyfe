import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { useCurrentProfile } from '@/lib/hooks/useCurrentProfile';
import { Sparkles, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Recommendations() {
  const { data: myProfile } = useCurrentProfile();

  // Backend: GET /api/recommendations → array of recommended profiles
  // Expected shape: [{ id, name, age, city, mainPhotoUrl, matchScore?, matchReason?, commonInterests? }]
  const { data: recommendations = [], isLoading } = useQuery({
    queryKey: ['recommendations'],
    queryFn: () => api.get('/api/recommendations'),
    enabled: !!myProfile,
  });

  return (
    <div className="px-4 pt-4 pb-8">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-bold">מומלצים עבורך</h1>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : recommendations.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-[40vh] text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">עדיין אין המלצות. חזרי בהמשך!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recommendations.map((rec, i) => (
            <motion.div
              key={rec.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-3 rounded-2xl bg-card border hover:shadow-sm transition"
            >
              <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 relative">
                <img
                  src={rec.mainPhotoUrl || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100'}
                  alt={rec.name}
                  className="w-full h-full object-cover"
                />
                {rec.matchScore != null && (
                  <div className="absolute bottom-0 left-0 right-0 bg-primary/90 text-primary-foreground text-[10px] text-center font-bold py-0.5">
                    {rec.matchScore}%
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm">{rec.name}{rec.age ? `, ${rec.age}` : ''}</h3>
                {rec.matchReason && (
                  <p className="text-xs text-muted-foreground">{rec.matchReason}</p>
                )}
                {rec.commonInterests?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {rec.commonInterests.slice(0, 3).map((interest) => (
                      <Badge key={interest} variant="secondary" className="text-[10px] py-0 px-1.5">{interest}</Badge>
                    ))}
                  </div>
                )}
              </div>
              <Link to="/discover">
                <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs gap-1">
                  <Eye className="w-3 h-3" />
                  צפייה
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
