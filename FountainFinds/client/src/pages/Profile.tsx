import { useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import BottomNavigation from "@/components/BottomNavigation";
import { ArrowLeft, Star, Droplet, ChevronRight } from "lucide-react";
import type { ReviewWithUser, Fountain } from "@shared/schema";

export default function Profile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Fetch user's reviews
  const { data: userReviews, isLoading: reviewsLoading } = useQuery<
    ReviewWithUser[]
  >({
    queryKey: ["/api/users", user?.id, "reviews"],
    enabled: isAuthenticated && !!user?.id,
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to load your reviews",
        variant: "destructive",
      });
    },
  });

  // Fetch user's fountains
  const { data: userFountains, isLoading: fountainsLoading } = useQuery<
    Fountain[]
  >({
    queryKey: ["/api/users", user?.id, "fountains"],
    enabled: isAuthenticated && !!user?.id,
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to load your fountains",
        variant: "destructive",
      });
    },
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const handleSignOut = () => {
    toast({
      title: "Signing out",
      description: "You will be redirected shortly...",
    });
    setTimeout(() => {
      window.location.href = "/api/logout";
    }, 500);
  };

  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.email) {
      return user.email;
    }
    return "User";
  };

  // Calculate user stats
  const reviewCount = userReviews?.length || 0;
  const fountainCount = userFountains?.length || 0;

  // Level system based on activity
  const calculateLevel = () => {
    const totalActivity = reviewCount + fountainCount * 3; // Fountains are worth more points

    if (totalActivity >= 50) return { level: 5, title: "Fountaineer" };
    if (totalActivity >= 25) return { level: 4, title: "Expert Explorer" };
    if (totalActivity >= 12) return { level: 3, title: "Active Explorer" };
    if (totalActivity >= 5) return { level: 2, title: "Explorer" };
    return { level: 1, title: "Newcomer" };
  };

  const { level, title } = calculateLevel();

  const menuItems = [
    {
      icon: Star,
      label: "My Reviews",
      color: "bg-primary/10 text-primary",
      onClick: () => setLocation("/my-reviews"),
      testId: "button-my-reviews",
    },
    {
      icon: Droplet,
      label: "My Fountains",
      color: "bg-secondary/10 text-secondary",
      onClick: () => setLocation("/my-fountains"),
      testId: "button-my-fountains",
    },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const isDataLoading = reviewsLoading || fountainsLoading;

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pt-6">
          <Button
            onClick={() => setLocation("/")}
            size="icon"
            variant="secondary"
            className="w-10 h-10"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Profile</h1>
          <div className="w-10 h-10"></div>
        </div>

        {/* Profile Info */}
        <div className="text-center mb-8">
          <Avatar className="w-24 h-24 mx-auto mb-4">
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          <h2
            className="text-xl font-bold text-foreground mb-1"
            data-testid="user-name"
          >
            {getUserDisplayName()}
          </h2>
          <p className="text-muted-foreground" data-testid="user-email">
            {user?.email || "No email provided"}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="text-center">
              {isDataLoading ? (
                <div className="text-2xl font-bold text-muted-foreground">
                  ...
                </div>
              ) : (
                <div
                  className="text-2xl font-bold text-foreground"
                  data-testid="stat-reviews"
                >
                  {reviewCount}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Reviews</div>
            </div>
            <div className="text-center">
              {isDataLoading ? (
                <div className="text-2xl font-bold text-muted-foreground">
                  ...
                </div>
              ) : (
                <div
                  className="text-2xl font-bold text-foreground"
                  data-testid="stat-fountains-added"
                >
                  {fountainCount}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Added</div>
            </div>
            <div className="text-center">
              {isDataLoading ? (
                <div className="text-2xl font-bold text-muted-foreground">
                  ...
                </div>
              ) : (
                <div
                  className="text-2xl font-bold text-foreground"
                  data-testid="stat-level"
                >
                  Level {level}
                </div>
              )}
              <div className="text-sm text-muted-foreground">{title}</div>
            </div>
          </div>
        </div>

        {/* Menu Options */}
        <div className="space-y-4 mb-8">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} className="p-0">
                <Button
                  variant="ghost"
                  className="w-full p-4 h-auto justify-between hover:bg-muted/50"
                  onClick={item.onClick}
                  data-testid={item.testId}
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-medium text-foreground">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Sign Out */}
        <Button
          onClick={handleSignOut}
          variant="destructive"
          className="w-full"
          data-testid="button-sign-out"
        >
          Sign Out
        </Button>
      </div>

      <BottomNavigation />
    </div>
  );
}
