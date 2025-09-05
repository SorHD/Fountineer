import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import ReviewCard from "@/components/ReviewCard";
import BottomNavigation from "@/components/BottomNavigation";
import { ArrowLeft } from "lucide-react";
import type { ReviewWithUser } from "@shared/schema";

interface AllReviewsProps {
  params: { id: string };
}

export default function AllReviews({ params }: AllReviewsProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [filter, setFilter] = useState<string>("all");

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

  const { data: reviews, isLoading: reviewsLoading } = useQuery<ReviewWithUser[]>({
    queryKey: ["/api/fountains", params.id, "reviews"],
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
        description: "Failed to load reviews",
        variant: "destructive",
      });
    },
  });

  const filterButtons = [
    { key: "all", label: "All" },
    { key: "5", label: "5 Stars" },
    { key: "4", label: "4 Stars" },
    { key: "3", label: "3 Stars" },
    { key: "recent", label: "Recent" },
  ];

  const filteredReviews = reviews?.filter(review => {
    if (filter === "all") return true;
    if (filter === "recent") return true; // Already sorted by date
    if (["5", "4", "3"].includes(filter)) {
      return review.rating === parseInt(filter);
    }
    return true;
  }) || [];

  if (authLoading || reviewsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pt-6">
          <Button
            onClick={() => setLocation(`/fountain/${params.id}`)}
            size="icon"
            variant="secondary"
            className="w-10 h-10"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">All Reviews</h1>
          <div className="w-10"></div>
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2 mb-6 overflow-x-auto">
          {filterButtons.map((filterBtn) => (
            <Button
              key={filterBtn.key}
              variant={filter === filterBtn.key ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(filterBtn.key)}
              className="whitespace-nowrap"
              data-testid={`filter-${filterBtn.key}`}
            >
              {filterBtn.label}
            </Button>
          ))}
        </div>

        {/* Reviews List */}
        {filteredReviews.length > 0 ? (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <h3 className="font-semibold text-foreground mb-2">
              {filter === "all" ? "No reviews yet" : `No ${filterButtons.find(f => f.key === filter)?.label.toLowerCase()} reviews`}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {filter === "all" 
                ? "Be the first to review this fountain"
                : "Try adjusting your filter selection"
              }
            </p>
            {filter === "all" && (
              <Button 
                onClick={() => setLocation(`/fountain/${params.id}/review`)}
                data-testid="button-write-first-review"
              >
                Write First Review
              </Button>
            )}
          </Card>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}
