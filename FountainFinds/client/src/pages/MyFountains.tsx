import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, MapPin } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import StarRating from "@/components/StarRating";
import BottomNavigation from "@/components/BottomNavigation";
import type { FountainWithDetails } from "@shared/schema";

export default function MyFountains() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const { data: fountains, isLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "fountains"],
    enabled: isAuthenticated && !!user,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const typedFountains = fountains as FountainWithDetails[];

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background border-b p-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocation("/profile")}
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">My Fountains</h1>
          </div>
        </div>

        {/* Fountains List */}
        <div className="p-4 space-y-4">
          {!typedFountains || typedFountains.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground mb-4">You haven't added any fountains yet.</p>
                <Button onClick={() => setLocation("/add")} data-testid="button-add-fountain">
                  Add Your First Fountain
                </Button>
              </CardContent>
            </Card>
          ) : (
            typedFountains.map((fountain) => (
              <Card 
                key={fountain.id} 
                className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setLocation(`/fountain/${fountain.id}`)}
                data-testid={`card-fountain-${fountain.id}`}
              >
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Fountain Name and Rating */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg leading-tight">{fountain.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <StarRating rating={fountain.averageRating || 0} readonly />
                          <span className="text-sm text-muted-foreground">
                            ({fountain.reviewCount} review{fountain.reviewCount !== 1 ? 's' : ''})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">{fountain.address}</span>
                    </div>

                    {/* Features */}
                    <div className="flex flex-wrap gap-2">
                      {fountain.temperature && (
                        <Badge variant="secondary" className="text-xs">
                          {fountain.temperature === 'room-temp' ? 'Room Temp' : fountain.temperature}
                        </Badge>
                      )}
                      {fountain.accessibility && (
                        <Badge variant="secondary" className="text-xs">
                          Accessible
                        </Badge>
                      )}
                      {fountain.waterPressure && (
                        <Badge variant="outline" className="text-xs">
                          {fountain.waterPressure} pressure
                        </Badge>
                      )}
                    </div>

                    {/* Photos */}
                    {fountain.photos && fountain.photos.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {fountain.photos.slice(0, 3).map((photo, index) => (
                          <img
                            key={index}
                            src={photo}
                            alt={`${fountain.name} photo ${index + 1}`}
                            className="w-full aspect-square object-cover rounded-md"
                            data-testid={`img-fountain-photo-${index}`}
                          />
                        ))}
                        {fountain.photos.length > 3 && (
                          <div className="aspect-square bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                            +{fountain.photos.length - 3} more
                          </div>
                        )}
                      </div>
                    )}

                    {/* Added Date */}
                    <div className="text-xs text-muted-foreground">
                      Added {new Date(fountain.createdAt!).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}