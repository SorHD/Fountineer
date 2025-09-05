import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import StarRating from "@/components/StarRating";
import BottomNavigation from "@/components/BottomNavigation";
import type { ReviewWithUser } from "@shared/schema";

export default function MyReviews() {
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

  const { data: reviews, isLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "reviews"],
    enabled: isAuthenticated && !!user,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const typedReviews = reviews as ReviewWithUser[];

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
            <h1 className="text-xl font-semibold">My Reviews</h1>
          </div>
        </div>

        {/* Reviews List */}
        <div className="p-4 space-y-4">
          {!typedReviews || typedReviews.length === 0 ? (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground mb-4">You haven't written any reviews yet.</p>
                <Button onClick={() => setLocation("/")} data-testid="button-explore">
                  Explore Fountains
                </Button>
              </CardContent>
            </Card>
          ) : (
            typedReviews.map((review) => (
              <Card key={review.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    {/* Rating */}
                    <div className="flex items-center gap-2">
                      <StarRating rating={review.rating} readonly />
                      <span className="text-sm text-muted-foreground">
                        {new Date(review.createdAt!).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Review Text */}
                    {review.content && (
                      <p className="text-sm leading-relaxed">{review.content}</p>
                    )}

                    {/* Review Details */}
                    <div className="grid grid-cols-3 gap-4 text-xs">
                      {review.temperature && (
                        <div className="text-center">
                          <div className="text-muted-foreground mb-1">Temperature</div>
                          <div className="font-medium capitalize">{review.temperature}</div>
                        </div>
                      )}
                      {review.waterPressure && (
                        <div className="text-center">
                          <div className="text-muted-foreground mb-1">Pressure</div>
                          <div className="font-medium capitalize">{review.waterPressure}</div>
                        </div>
                      )}
                      {review.cleanliness && (
                        <div className="text-center">
                          <div className="text-muted-foreground mb-1">Cleanliness</div>
                          <div className="font-medium capitalize">{review.cleanliness}</div>
                        </div>
                      )}
                    </div>

                    {/* Review Photos */}
                    {review.photos && review.photos.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Photos</div>
                        <div className="grid grid-cols-2 gap-2">
                          {review.photos.map((photo, index) => (
                            <img
                              key={index}
                              src={photo}
                              alt={`Review photo ${index + 1}`}
                              className="w-full aspect-square object-cover rounded-lg"
                              data-testid={`img-review-photo-${index}`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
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