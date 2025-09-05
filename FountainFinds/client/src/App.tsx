import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import FountainDetail from "@/pages/FountainDetail";
import WriteReview from "@/pages/WriteReview";
import AddFountain from "@/pages/AddFountain";
import AllReviews from "@/pages/AllReviews";
import Profile from "@/pages/Profile";
import MyReviews from "@/pages/MyReviews";
import MyFountains from "@/pages/MyFountains";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/fountain/:id" component={FountainDetail} />
          <Route path="/fountain/:id/review" component={WriteReview} />
          <Route path="/fountain/:id/reviews" component={AllReviews} />
          <Route path="/add-fountain" component={AddFountain} />
          <Route path="/profile" component={Profile} />
          <Route path="/my-reviews" component={MyReviews} />
          <Route path="/my-fountains" component={MyFountains} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
