import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import StarRating from "./StarRating";
import type { FountainWithDetails } from "@shared/schema";

interface FountainCardProps {
  fountain: FountainWithDetails;
  onClick: () => void;
}

export default function FountainCard({ fountain, onClick }: FountainCardProps) {
  const getTemperatureBadge = (temp?: string) => {
    switch (temp) {
      case "cold":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700">Cold</Badge>;
      case "room-temp":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-700">Room Temp</Badge>;
      case "warm":
        return <Badge variant="destructive" className="bg-red-100 text-red-700">Warm</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card 
      className="p-4 cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
      data-testid={`fountain-card-${fountain.id}`}
    >
      <div className="flex space-x-4">
        <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg flex items-center justify-center">
          <div className="w-8 h-8 bg-primary rounded-full"></div>
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-foreground" data-testid="fountain-name">
            {fountain.name}
          </h3>
          <p className="text-sm text-muted-foreground mb-2" data-testid="fountain-address">
            {fountain.address}
          </p>
          <div className="flex items-center space-x-2">
            <StarRating rating={fountain.averageRating || 0} size="sm" />
            <span className="text-sm text-muted-foreground" data-testid="fountain-rating">
              {fountain.averageRating?.toFixed(1) || "0.0"}
            </span>
            <span className="text-sm text-muted-foreground" data-testid="fountain-review-count">
              ({fountain.reviewCount || 0} reviews)
            </span>
          </div>
        </div>
        <div className="text-right">
          {getTemperatureBadge(fountain.temperature)}
        </div>
      </div>
    </Card>
  );
}
