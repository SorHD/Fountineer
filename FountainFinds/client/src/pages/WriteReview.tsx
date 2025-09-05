import { useState, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import StarRating from "@/components/StarRating";
import BottomNavigation from "@/components/BottomNavigation";
import { ArrowLeft, Camera, X } from "lucide-react";

interface WriteReviewProps {
  params: { id: string };
}

const reviewSchema = z.object({
  rating: z.number().min(1, "Please select a rating").max(5),
  content: z.string().optional(),
  temperature: z.enum(["cold", "room-temp", "warm"], {
    errorMap: () => ({ message: "Please select water temperature" }),
  }),
  waterPressure: z.enum(["low", "good", "high"], {
    errorMap: () => ({ message: "Please select water pressure" }),
  }),
  cleanliness: z.enum(["poor", "good", "excellent"], {
    errorMap: () => ({ message: "Please select cleanliness rating" }),
  }),
  photos: z.array(z.string()).optional(),
});

type ReviewForm = z.infer<typeof reviewSchema>;

export default function WriteReview({ params }: WriteReviewProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

  // Fetch fountain details using useQuery (updated to use object syntax)
  const {
    data: fountain,
    isLoading: fountainLoading,
    isError: fountainError,
  } = useQuery({
    queryKey: ["/api/fountains", params.id],
  });

  const form = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: 0, // Start with 0 to force user selection
      content: "",
      // Don't set defaults for required enum fields to force validation
    },
  });

  // Watch the rating field to keep star rating in sync
  const watchedRating = form.watch("rating");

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

  // Handle photo selection
  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    if (selectedPhotos.length >= 3) {
      toast({
        title: "Limit Reached",
        description: "You can upload up to 3 photos only.",
        variant: "destructive",
      });
      return;
    }

    // Limit to 3 photos maximum
    const newFiles = [...selectedPhotos, ...files].slice(0, 3);
    setSelectedPhotos(newFiles);

    // Create preview URLs
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setPhotoPreviews(newPreviews);
  };

  // Remove a photo
  const removePhoto = (index: number) => {
    const newFiles = selectedPhotos.filter((_, i) => i !== index);
    const newPreviews = photoPreviews.filter((_, i) => i !== index);

    // Clean up object URL
    URL.revokeObjectURL(photoPreviews[index]);

    setSelectedPhotos(newFiles);
    setPhotoPreviews(newPreviews);
  };

  // Convert files to base64 for storage
  const convertPhotosToBase64 = async (files: File[]): Promise<string[]> => {
    const base64Photos: string[] = [];

    for (const file of files) {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result);
        };
        reader.readAsDataURL(file);
      });
      base64Photos.push(base64);
    }

    return base64Photos;
  };

  const createReviewMutation = useMutation({
    mutationFn: async (reviewData: ReviewForm) => {
      const response = await apiRequest(
        "POST",
        `/api/fountains/${params.id}/reviews`,
        reviewData,
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your review has been submitted!",
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/fountains", params.id],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/fountains", params.id, "reviews"],
      });
      setLocation(`/fountain/${params.id}`);
    },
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
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ReviewForm) => {
    try {
      const photos =
        selectedPhotos.length > 0
          ? await convertPhotosToBase64(selectedPhotos)
          : [];

      createReviewMutation.mutate({
        ...data,
        photos,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process photos. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle form validation errors
  const onError = (errors: any) => {
    const errorMessages: string[] = [];

    if (errors.rating) {
      errorMessages.push("Please select a rating");
    }
    if (errors.temperature) {
      errorMessages.push("Please select water temperature");
    }
    if (errors.waterPressure) {
      errorMessages.push("Please select water pressure");
    }
    if (errors.cleanliness) {
      errorMessages.push("Please select cleanliness rating");
    }

    if (errorMessages.length > 0) {
      toast({
        title: "Missing Required Fields",
        description: errorMessages.join(", "),
        variant: "destructive",
      });
    }
  };

  const createFilterButton = (
    category: "temperature" | "waterPressure" | "cleanliness",
    value: string,
    label: string,
  ) => {
    const currentValue = form.watch(category);
    const isSelected = currentValue === value;

    return (
      <Button
        type="button"
        variant={isSelected ? "default" : "outline"}
        size="sm"
        onClick={() => {
          form.setValue(category, value as any);
          // Clear any validation errors for this field
          form.clearErrors(category);
        }}
        data-testid={`filter-${category}-${value}`}
      >
        {label}
      </Button>
    );
  };

  // Handle star rating change
  const handleRatingChange = (rating: number) => {
    form.setValue("rating", rating);
    form.clearErrors("rating");
  };

  if (authLoading) {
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
          <h1 className="text-xl font-bold text-foreground">Write Review</h1>
          <div className="w-10"></div>
        </div>

        {/* Fountain Info */}
        <Card className="p-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-primary rounded-full"></div>
            </div>
            <div className="flex-1">
              {fountainLoading ? (
                <>
                  <h3 className="font-semibold text-foreground">
                    Fountain Details
                  </h3>
                  <p className="text-sm text-muted-foreground">Loading...</p>
                </>
              ) : fountainError ? (
                <>
                  <h3 className="font-semibold text-foreground">
                    Error Loading Fountain
                  </h3>
                  <p className="text-sm text-destructive">
                    Failed to load fountain details
                  </p>
                </>
              ) : fountain ? (
                <>
                  <h3 className="font-semibold text-foreground">
                    {fountain.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {fountain.address}
                  </p>
                  {fountain.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {fountain.description}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-foreground">
                    Fountain Not Found
                  </h3>
                  <p className="text-sm text-destructive">
                    This fountain could not be found
                  </p>
                </>
              )}
            </div>
          </div>
        </Card>

        {/* Review Form */}
        <form
          onSubmit={form.handleSubmit(onSubmit, onError)}
          className="space-y-6"
        >
          {/* Rating */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-3 block">
              Overall Rating *
            </Label>
            <div className="flex justify-center mb-2">
              <StarRating
                rating={watchedRating}
                size="lg"
                interactive
                onRatingChange={handleRatingChange}
              />
            </div>
            {form.formState.errors.rating && (
              <p className="text-sm text-destructive text-center">
                {form.formState.errors.rating.message}
              </p>
            )}
          </div>

          {/* Quick Rating Categories */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-3 block">
              Quick Ratings *
            </Label>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-foreground">Water Temperature</span>
                  <div className="flex space-x-2">
                    {createFilterButton("temperature", "cold", "Cold")}
                    {createFilterButton(
                      "temperature",
                      "room-temp",
                      "Room Temp",
                    )}
                    {createFilterButton("temperature", "warm", "Warm")}
                  </div>
                </div>
                {form.formState.errors.temperature && (
                  <p className="text-sm text-destructive text-right">
                    {form.formState.errors.temperature.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-foreground">Water Pressure</span>
                  <div className="flex space-x-2">
                    {createFilterButton("waterPressure", "low", "Low")}
                    {createFilterButton("waterPressure", "good", "Good")}
                    {createFilterButton("waterPressure", "high", "High")}
                  </div>
                </div>
                {form.formState.errors.waterPressure && (
                  <p className="text-sm text-destructive text-right">
                    {form.formState.errors.waterPressure.message}
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-foreground">Cleanliness</span>
                  <div className="flex space-x-2">
                    {createFilterButton("cleanliness", "poor", "Poor")}
                    {createFilterButton("cleanliness", "good", "Good")}
                    {createFilterButton(
                      "cleanliness",
                      "excellent",
                      "Excellent",
                    )}
                  </div>
                </div>
                {form.formState.errors.cleanliness && (
                  <p className="text-sm text-destructive text-right">
                    {form.formState.errors.cleanliness.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Written Review */}
          <div>
            <Label
              htmlFor="content"
              className="text-sm font-medium text-foreground mb-2 block"
            >
              Share Your Experience
            </Label>
            <Textarea
              id="content"
              rows={4}
              placeholder="Tell others about this fountain..."
              {...form.register("content")}
              className="resize-none"
              data-testid="textarea-review-content"
            />
          </div>

          {/* Photo Upload */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">
              Add Photos (Optional)
            </Label>

            {/* Photo Upload Button */}
            <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
                id="review-photo-upload"
                data-testid="input-review-photo-upload"
              />
              <label
                htmlFor="review-photo-upload"
                className="block border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
              >
                <div className="w-12 h-12 mx-auto mb-2 bg-muted rounded-lg flex items-center justify-center">
                  <Camera className="w-6 h-6 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-2">
                  {selectedPhotos.length === 0
                    ? "Tap to add photos"
                    : `${selectedPhotos.length} photo(s) selected`}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedPhotos.length === 0
                    ? "Up to 3 photos"
                    : "Tap to add more (max 3)"}
                </p>
              </label>
            </div>

            {/* Photo Previews */}
            {photoPreviews.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {photoPreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Review photo ${index + 1}`}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removePhoto(index)}
                      data-testid={`button-remove-review-photo-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full"
            disabled={createReviewMutation.isPending}
            data-testid="button-submit-review"
          >
            {createReviewMutation.isPending ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </div>

      <BottomNavigation />
    </div>
  );
}
