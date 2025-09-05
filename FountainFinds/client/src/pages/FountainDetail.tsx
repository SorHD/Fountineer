import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import StarRating from "@/components/StarRating";
import ReviewCard from "@/components/ReviewCard";
import GoogleMap from "@/components/GoogleMap";
import BottomNavigation from "@/components/BottomNavigation";
import { ArrowLeft, Share, MapPin, Clock, CheckCircle, Thermometer } from "lucide-react";
import type { FountainWithDetails, ReviewWithUser } from "@shared/schema";

interface FountainDetailProps {
  params: { id: string };
}

export default function FountainDetail({ params }: FountainDetailProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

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

  const { data: fountain, isLoading: fountainLoading } = useQuery<FountainWithDetails>({
    queryKey: ["/api/fountains", params.id],
    enabled: isAuthenticated,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to load fountain details",
        variant: "destructive",
      });
    },
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery<ReviewWithUser[]>({
    queryKey: ["/api/fountains", params.id, "reviews"],
    enabled: isAuthenticated && !!fountain,
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
    },
  });

  if (authLoading || fountainLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!fountain) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-6 text-center">
          <h2 className="text-lg font-semibold mb-2">Fountain not found</h2>
          <Button onClick={() => setLocation("/")} data-testid="button-back-home">
            Back to Home
          </Button>
        </Card>
      </div>
    );
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: fountain.name,
        text: `Check out this fountain: ${fountain.name}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Fountain link copied to clipboard",
      });
    }
  };

  const getQuickInfoItems = () => {
    const items = [];

    if (fountain.temperature) {
      items.push({
        icon: Thermometer,
        label: fountain.temperature.charAt(0).toUpperCase() + fountain.temperature.slice(1),
        sublabel: "Temperature",
        color: "bg-secondary"
      });
    }

    if (fountain.cleanliness) {
      items.push({
        icon: CheckCircle,
        label: fountain.cleanliness.charAt(0).toUpperCase() + fountain.cleanliness.slice(1),
        sublabel: "Condition",
        color: "bg-accent"
      });
    }

    items.push({
      icon: Clock,
      label: "24/7",
      sublabel: "Hours",
      color: "bg-primary"
    });

    return items;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header Image/Photos */}
      <div className="relative h-64">
        {fountain.photos && fountain.photos.length > 0 ? (
          <div className="relative h-full">
            <img
              src={fountain.photos[0]}
              alt={fountain.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            {fountain.photos.length > 1 && (
              <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                <span className="text-white text-xs">+{fountain.photos.length - 1} more</span>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-gradient-to-br from-primary/20 to-secondary/20 h-full">
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
          </div>
        )}

        {/* Navigation buttons */}
        <Button
          onClick={() => setLocation("/")}
          size="icon"
          variant="secondary"
          className="absolute top-6 left-6 w-10 h-10 bg-black/30 backdrop-blur-sm border-0 text-white hover:bg-black/50"
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <Button
          onClick={handleShare}
          size="icon"
          variant="secondary"
          className="absolute top-6 right-6 w-10 h-10 bg-black/30 backdrop-blur-sm border-0 text-white hover:bg-black/50"
          data-testid="button-share"
        >
          <Share className="h-4 w-4" />
        </Button>

        {/* Title overlay */}
        <div className="absolute bottom-6 left-6 right-6">
          <h1 className="text-2xl font-bold text-white mb-2" data-testid="fountain-name">
            {fountain.name}
          </h1>
          <div className="flex items-center space-x-4 text-white/90">
            <div className="flex items-center space-x-1">
              <MapPin className="h-4 w-4" />
              <span className="text-sm" data-testid="fountain-address">
                {fountain.address}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {/* Rating Summary */}
        <Card className="p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <StarRating rating={fountain.averageRating || 0} size="lg" />
                <span className="text-2xl font-bold text-foreground" data-testid="fountain-rating">
                  {(fountain.averageRating || 0).toFixed(1)}
                </span>
              </div>
              <p className="text-muted-foreground" data-testid="fountain-review-summary">
                Based on {fountain.reviewCount || 0} reviews
              </p>
            </div>
            <Button 
              onClick={() => setLocation(`/fountain/${params.id}/review`)}
              data-testid="button-write-review"
            >
              Write Review
            </Button>
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-3 gap-4">
            {getQuickInfoItems().map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="text-center">
                  <div className={`w-12 h-12 ${item.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-sm font-medium text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sublabel}</p>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Description */}
        {fountain.description && (
          <Card className="p-4 mb-6">
            <h3 className="font-semibold text-foreground mb-2">Description</h3>
            <p className="text-muted-foreground text-sm" data-testid="fountain-description">
              {fountain.description}
            </p>
          </Card>
        )}

        {/* Photo Gallery */}
        {fountain.photos && fountain.photos.length > 1 && (
          <Card className="p-4 mb-6">
            <h3 className="font-semibold text-foreground mb-3">Photos</h3>
            <div className="grid grid-cols-2 gap-2">
              {fountain.photos.slice(1).map((photo, index) => (
                <img
                  key={index}
                  src={photo}
                  alt={`${fountain.name} photo ${index + 2}`}
                  className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  onClick={() => {
                    // Simple photo viewer - could be enhanced with a modal
                    window.open(photo, '_blank');
                  }}
                />
              ))}
            </div>
          </Card>
        )}

        {/* Reviews Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Reviews</h2>
            {(reviews?.length || 0) > 2 && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation(`/fountain/${params.id}/reviews`)}
                data-testid="button-see-all-reviews"
              >
                See All
              </Button>
            )}
          </div>

          {reviewsLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }, (_, i) => (
                <Card key={i} className="p-4">
                  <div className="animate-pulse flex space-x-3">
                    <div className="w-10 h-10 bg-muted rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/4"></div>
                      <div className="h-3 bg-muted rounded w-1/6"></div>
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : reviews && reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.slice(0, 2).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <h3 className="font-semibold text-foreground mb-2">No reviews yet</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Be the first to review this fountain
              </p>
              <Button 
                onClick={() => setLocation(`/fountain/${params.id}/review`)}
                data-testid="button-first-review"
              >
                Write First Review
              </Button>
            </Card>
          )}
        </div>

        {/* Location Map */}
        <Card className="p-4">
          <h3 className="font-semibold text-foreground mb-3">Location</h3>
          <div className="mb-3 rounded-lg overflow-hidden">
            <GoogleMap
              fountains={[fountain]}
              center={{
                lat: parseFloat(fountain.latitude),
                lng: parseFloat(fountain.longitude),
              }}
              zoom={16}
              height="200px"
            />
          </div>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="fountain-full-address">
              {fountain.address}
            </p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                const url = `https://www.google.com/maps/dir/?api=1&destination=${fountain.latitude},${fountain.longitude}`;
                window.open(url, '_blank');
              }}
              data-testid="button-get-directions"
            >
              Get Directions
            </Button>
          </div>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  );
}