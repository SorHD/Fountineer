import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import LocationPicker from "@/components/LocationPicker";
import BottomNavigation from "@/components/BottomNavigation";
import { ArrowLeft, MapPin, Camera, X } from "lucide-react";
import { insertFountainSchema } from "@shared/schema";
import type { InsertFountain } from "@shared/schema";

export default function AddFountain() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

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

  const form = useForm<InsertFountain>({
    resolver: zodResolver(insertFountainSchema),
    defaultValues: {
      name: "",
      description: "",
      latitude: "40.7831", // Default to NYC coordinates for demo
      longitude: "-73.9712",
      address: "",
      temperature: undefined,
      accessibility: false,
      waterPressure: undefined,
      cleanliness: undefined,
    },
  });

  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);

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

    const newFiles = [...selectedPhotos, ...files].slice(0, 3);
    setSelectedPhotos(newFiles);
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

  // Convert files to base64 for storage (simplified approach)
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

  const createFountainMutation = useMutation({
    mutationFn: async (fountainData: InsertFountain) => {
      const response = await apiRequest("POST", "/api/fountains", fountainData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Fountain added successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/fountains"] });
      setLocation("/");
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
        description: "Failed to add fountain. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: InsertFountain) => {
    try {
      // Convert photos to base64 if any selected
      const photos =
        selectedPhotos.length > 0
          ? await convertPhotosToBase64(selectedPhotos)
          : [];

      // Include photos in the fountain data
      const fountainData = {
        ...data,
        photos,
      };

      createFountainMutation.mutate(fountainData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process photos. Please try again.",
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
          form.setValue(category, isSelected ? undefined : (value as any));
        }}
        data-testid={`filter-${category}-${value}`}
      >
        {label}
      </Button>
    );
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
            onClick={() => setLocation("/")}
            size="icon"
            variant="secondary"
            className="w-10 h-10"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Add Fountain</h1>
          <div className="w-10"></div>
        </div>

        {/* Form */}
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Interactive Location Picker */}
          <div>
            <LocationPicker
              height="250px"
              onLocationSelect={(location) => {
                form.setValue("latitude", location.lat.toString());
                form.setValue("longitude", location.lng.toString());
                form.setValue("address", location.address);
              }}
            />
          </div>

          {/* Address */}
          <div>
            <Label
              htmlFor="address"
              className="text-sm font-medium text-foreground mb-2 block"
            >
              Address
            </Label>
            <Input
              id="address"
              type="text"
              placeholder="Enter the fountain's address"
              {...form.register("address")}
              data-testid="input-address"
            />
            {form.formState.errors.address && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.address.message}
              </p>
            )}
          </div>

          {/* Fountain Name */}
          <div>
            <Label
              htmlFor="name"
              className="text-sm font-medium text-foreground mb-2 block"
            >
              Fountain Name
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="e.g., Central Park Fountain"
              {...form.register("name")}
              data-testid="input-fountain-name"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <Label
              htmlFor="description"
              className="text-sm font-medium text-foreground mb-2 block"
            >
              Description (Optional)
            </Label>
            <Textarea
              id="description"
              rows={3}
              placeholder="Describe the fountain..."
              {...form.register("description")}
              className="resize-none"
              data-testid="textarea-description"
            />
          </div>

          {/* Quick Info */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-3 block">
              Quick Info
            </Label>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-foreground">Water Temperature</span>
                <div className="flex space-x-2">
                  {createFilterButton("temperature", "cold", "Cold")}
                  {createFilterButton("temperature", "room-temp", "Room Temp")}
                  {createFilterButton("temperature", "warm", "Warm")}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-foreground">Water Pressure</span>
                <div className="flex space-x-2">
                  {createFilterButton("waterPressure", "low", "Low")}
                  {createFilterButton("waterPressure", "good", "Good")}
                  {createFilterButton("waterPressure", "high", "High")}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-foreground">Cleanliness</span>
                <div className="flex space-x-2">
                  {createFilterButton("cleanliness", "poor", "Poor")}
                  {createFilterButton("cleanliness", "good", "Good")}
                  {createFilterButton("cleanliness", "excellent", "Excellent")}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-foreground">Accessibility</span>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="accessibility"
                    checked={form.watch("accessibility") || false}
                    onCheckedChange={(checked) => {
                      form.setValue("accessibility", !!checked);
                    }}
                    data-testid="checkbox-accessibility"
                  />
                  <Label htmlFor="accessibility" className="text-sm">
                    Wheelchair accessible
                  </Label>
                </div>
              </div>
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">
              Add Photos
            </Label>

            {/* Photo Upload Button */}
            <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
                id="photo-upload"
                data-testid="input-photo-upload"
              />
              <label
                htmlFor="photo-upload"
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
                    ? "Help others find this fountain"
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
                      alt={`Preview ${index + 1}`}
                      className="w-full h-20 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 w-6 h-6 p-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removePhoto(index)}
                      data-testid={`button-remove-photo-${index}`}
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
            disabled={createFountainMutation.isPending}
            data-testid="button-add-fountain"
          >
            {createFountainMutation.isPending ? "Adding..." : "Add Fountain"}
          </Button>
        </form>
      </div>

      <BottomNavigation />
    </div>
  );
}
