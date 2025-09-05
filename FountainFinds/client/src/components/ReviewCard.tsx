import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import StarRating from "./StarRating";
import type { ReviewWithUser } from "@shared/schema";

interface ReviewCardProps {
  review: ReviewWithUser;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const formatDate = (date: Date | string) => {
    const reviewDate = typeof date === "string" ? new Date(date) : date;
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - reviewDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    return reviewDate.toLocaleDateString();
  };

  return (
    <Card className="p-4" data-testid={`review-${review.id}`}>
      <div className="flex items-start space-x-3">
        <Avatar className="w-10 h-10">
          <AvatarImage src={review.user?.profileImageUrl} />
          <AvatarFallback className="bg-primary text-primary-foreground">
            {getInitials(review.user?.firstName, review.user?.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-foreground" data-testid="reviewer-name">
              {review.user?.firstName && review.user?.lastName 
                ? `${review.user.firstName} ${review.user.lastName}`
                : review.user?.email || "Anonymous"
              }
            </h4>
            <span className="text-sm text-muted-foreground" data-testid="review-date">
              {formatDate(review.createdAt!)}
            </span>
          </div>
          <div className="mb-2">
            <StarRating rating={review.rating} size="sm" />
          </div>
          {review.content && (
            <p className="text-muted-foreground text-sm" data-testid="review-content">
              {review.content}
            </p>
          )}
          {(review.temperature || review.waterPressure || review.cleanliness) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {review.temperature && (
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  Temperature: {review.temperature}
                </span>
              )}
              {review.waterPressure && (
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  Pressure: {review.waterPressure}
                </span>
              )}
              {review.cleanliness && (
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  Cleanliness: {review.cleanliness}
                </span>
              )}
            </div>
          )}
          {review.photos && review.photos.length > 0 && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-2">
                {review.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Review photo ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-md cursor-pointer hover:opacity-80 transition-opacity border border-border"
                    onClick={() => window.open(photo, '_blank')}
                    data-testid={`img-review-photo-${index}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}