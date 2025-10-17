import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import hhsLogo from "@assets/generated_images/HHS_globe_logo_design_d7d0703f.png";

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-20 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img 
              src={hhsLogo} 
              alt="Helping Hand Systems" 
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain"
              data-testid="img-logo"
            />
            <div className="hidden sm:block">
              <h1 className="text-lg font-semibold text-foreground">Helping Hand Systems</h1>
              <p className="text-xs text-muted-foreground">Solar Solutions for Texas</p>
            </div>
          </div>
          
          <Button 
            variant="default" 
            size="default"
            className="gap-2"
            data-testid="button-call"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline">Call Now</span>
            <span className="sm:hidden">Call</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
