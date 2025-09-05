import { useLocation } from "wouter";
import { MapPin, Plus, User, MessageSquare } from "lucide-react";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const navItems = [
    { path: "/", icon: MapPin, label: "Map", testId: "nav-map" },
    { path: "/my-reviews", icon: MessageSquare, label: "Reviews", testId: "nav-reviews" },
    { path: "/add-fountain", icon: Plus, label: "Add", testId: "nav-add" },
    { path: "/profile", icon: User, label: "Profile", testId: "nav-profile" },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 max-w-[430px] w-full z-40 bg-background border-t border-border">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className="flex flex-col items-center space-y-1 px-3 py-2 transition-colors"
              data-testid={item.testId}
            >
              <Icon 
                className={`h-5 w-5 ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`} 
              />
              <span 
                className={`text-xs ${
                  isActive ? "text-primary font-medium" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}