import { Link, useLocation } from "react-router-dom";
import { Compass, Heart, MessageCircle, User, Shield } from "lucide-react";

const tabs = [
  { path: "/discover",  label: "גילוי",          icon: Compass },
  { path: "/my-likes",  label: "הבחירות שלי",    icon: Heart },
  { path: "/chats",     label: "צ׳אט",            icon: MessageCircle },
  { path: "/profile",   label: "פרופיל",          icon: User },
  { path: "/safety",    label: "בטיחות",          icon: Shield },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 safe-area-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map((tab) => {
          const isActive = location.pathname.startsWith(tab.path);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "fill-primary/20" : ""}`} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}