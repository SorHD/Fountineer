
What can I help you with today?





import { useQuery } from "@tanstack/react-query"; import { useState } from "react"; import { useLocation } from "wouter"; import { Button } from "@/components/ui/button"; import { Input } from "@/components/ui/input"; import { Card } from "@/components/ui/card"; import { useToast } from "@/hooks/use

pasted



6.35 KB •195 lines
•
Formatting may be inconsistent from source

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import FountainCard from "@/components/FountainCard";
import GoogleMap from "@/components/GoogleMap";
import BottomNavigation from "@/components/BottomNavigation";
import { Search, Plus, User } from "lucide-react";
import type { FountainWithDetails } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const {
    data: fountains,
    isLoading,
    error,
  } = useQuery<FountainWithDetails[]>({
    queryKey: ["/api/fountains"],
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
        description: "Failed to load fountains",
        variant: "destructive",
      });
    },
  });

  const filteredFountains =
    fountains
      ?.filter(
        (fountain) =>
          fountain.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          fountain.address.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      .slice(0, searchQuery || showAll ? fountains.length : 10) || [];

  const handleFountainClick = (fountainId: string) => {
    setLocation(`/fountain/${fountainId}`);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <div className="bg-background border-b border-border px-6 py-4 sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div>
            <h1
              className="text-xl font-bold text-foreground"
              data-testid="app-title"
            >
              Fountaineer
            </h1>
            <p className="text-sm text-muted-foreground">
              Find fountains near you
            </p>
          </div>
          <Button
            onClick={() => setLocation("/profile")}
            size="icon"
            className="w-10 h-10 rounded-full"
            data-testid="button-profile"
          >
            <User className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mt-4 relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for fountains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12"
            data-testid="input-search"
          />
        </div>
      </div>

      {/* Interactive Google Map */}
      <div className="relative h-96">
        <GoogleMap
          fountains={filteredFountains}
          height="384px"
          onFountainClick={(fountain) => handleFountainClick(fountain.id)}
          className="w-full"
        />
      </div>

      {/* Fountain List */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            {searchQuery ? "Search Results" : "Nearby Fountains"}
          </h2>
          {!searchQuery && fountains && fountains.length > 10 && !showAll && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(true)}
              data-testid="button-view-all"
            >
              View All
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse flex space-x-4">
                  <div className="w-16 h-16 bg-muted rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                    <div className="h-3 bg-muted rounded w-1/4"></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : filteredFountains.length > 0 ? (
          <div className="space-y-4">
            {filteredFountains.map((fountain) => (
              <FountainCard
                key={fountain.id}
                fountain={fountain}
                onClick={() => handleFountainClick(fountain.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-foreground mb-2">
              {searchQuery ? "No fountains found" : "No fountains yet"}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {searchQuery
                ? "Try adjusting your search terms"
                : "Be the first to add a fountain in your area"}
            </p>
            {!searchQuery && (
              <Button
                onClick={() => setLocation("/add-fountain")}
                data-testid="button-add-first-fountain"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add First Fountain
              </Button>
            )}
          </Card>
        )}
      </div>

      {/* Floating Add Button */}
      <Button
        onClick={() => setLocation("/add-fountain")}
        size="icon"
        className="fixed bottom-20 right-6 w-14 h-14 rounded-full shadow-lg z-30"
        data-testid="button-add-fountain"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <BottomNavigation />
    </div>
  );
}