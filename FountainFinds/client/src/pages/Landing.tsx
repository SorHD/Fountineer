import { Button } from "@/components/ui/button";

export default function Landing() {
  const handleGetStarted = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-accent to-secondary relative overflow-hidden">
      {/* Hero Section */}
      <div className="relative z-10 px-6 pt-16 pb-8 text-center max-w-md mx-auto">
        <div className="mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 bg-white rounded-full"></div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3" data-testid="app-title">
            Fountaineer
          </h1>
          <p className="text-xl text-blue-100 leading-relaxed" data-testid="app-tagline">
            Discover, rate, and share the best public fountains in your city
          </p>
        </div>
        
        {/* Mock phone display */}
        <div className="mb-12 relative">
          <div className="mx-auto rounded-2xl shadow-2xl w-64 h-80 bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
            <div className="text-center text-white/80">
              <div className="w-12 h-12 mx-auto mb-3 bg-white/20 rounded-lg flex items-center justify-center">
                <div className="w-6 h-6 bg-white/60 rounded"></div>
              </div>
              <p className="text-sm">Interactive Map</p>
              <p className="text-xs">Find nearby fountains</p>
            </div>
          </div>
          <div className="absolute -top-4 -right-4 bg-secondary text-white px-3 py-1 rounded-full text-sm font-semibold">
            <span className="text-xs">★</span> 4.8
          </div>
        </div>
        
        <div className="space-y-4">
          <Button 
            onClick={handleGetStarted}
            className="w-full bg-white text-primary font-semibold py-4 px-8 rounded-2xl shadow-lg hover:bg-white/90 transition-all duration-200"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
          <p className="text-blue-100 text-sm">
            Already have an account?{" "}
            <button 
              onClick={handleGetStarted}
              className="text-white font-semibold underline"
              data-testid="link-sign-in"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
      
      {/* Features Preview */}
      <div className="px-6 pb-8 max-w-md mx-auto">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="w-full h-20 bg-white/20 rounded-lg mb-2 flex items-center justify-center">
              <div className="w-8 h-8 bg-white/40 rounded-full"></div>
            </div>
            <p className="text-white text-sm font-medium">Find Fountains</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
            <div className="w-full h-20 bg-white/20 rounded-lg mb-2 flex items-center justify-center">
              <div className="flex space-x-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="w-2 h-2 bg-white/40 rounded-full"></div>
                ))}
              </div>
            </div>
            <p className="text-white text-sm font-medium">Rate Quality</p>
          </div>
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-20 h-20 bg-white rounded-full animate-pulse"></div>
        <div className="absolute bottom-40 right-8 w-16 h-16 bg-white rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-20 w-12 h-12 bg-white rounded-full animate-pulse delay-500"></div>
      </div>
    </div>
  );
}
