import { Upload, Edit3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@assets/generated_images/Texas_home_with_solar_panels_834025a4.png";

interface HeroProps {
  onUploadClick: () => void;
  onManualClick: () => void;
}

export function Hero({ onUploadClick, onManualClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[hsl(202,60%,25%)]/90 via-[hsl(202,60%,25%)]/85 to-[hsl(202,60%,25%)]/90" />
      </div>
      
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-28">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/20 backdrop-blur-sm border border-primary/30 rounded-full px-4 py-2 mb-6">
            <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-medium text-white">Limited Time - Zero Upfront Costs</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold text-white mb-6 leading-tight">
            Go Solar for <span className="text-primary">$0 Down</span>
            <br />
            Texas Homeowners Only
          </h1>
          
          <p className="text-lg sm:text-xl text-white/90 mb-8 sm:mb-10 max-w-2xl mx-auto leading-relaxed">
            See if you qualify for solar panels with zero upfront costs. 
            Get instant results in under 2 minutes.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg"
              variant="default"
              onClick={onUploadClick}
              className="w-full sm:w-auto min-w-[200px] h-12 sm:h-14 text-base sm:text-lg gap-2"
              data-testid="button-upload-bill"
            >
              <Upload className="h-5 w-5" />
              Upload Your Bill
            </Button>
            
            <Button 
              size="lg"
              variant="outline"
              onClick={onManualClick}
              className="w-full sm:w-auto min-w-[200px] h-12 sm:h-14 text-base sm:text-lg gap-2 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
              data-testid="button-enter-manually"
            >
              <Edit3 className="h-5 w-5" />
              Enter Info Manually
            </Button>
          </div>
          
          <div className="mt-10 sm:mt-12 flex flex-wrap justify-center gap-6 sm:gap-8 text-white/80 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-primary/30 flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <span>Licensed in Texas</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-primary/30 flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <span>No Hidden Fees</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-primary/30 flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-primary" />
              </div>
              <span>Local Installation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
