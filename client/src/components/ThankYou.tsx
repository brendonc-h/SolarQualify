import { CheckCircle2, Home, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ThankYouProps {
  onStartOver: () => void;
}

export function ThankYou({ onStartOver }: ThankYouProps) {
  return (
    <div className="space-y-6">
      <Card className="p-6 sm:p-8">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-[hsl(142,76%,45%)]/10 flex items-center justify-center">
            <CheckCircle2 className="h-12 w-12 text-[hsl(142,76%,45%)]" data-testid="icon-success" />
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Thank You for Your Interest!
            </h2>
            <p className="text-lg text-muted-foreground max-w-md mx-auto">
              Your application has been submitted successfully. Our solar experts will review your information and contact you within 24 hours.
            </p>
          </div>

          <div className="bg-primary/5 rounded-lg p-6 space-y-4">
            <h3 className="font-semibold text-foreground">What happens next?</h3>
            <div className="space-y-3 text-left">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">1</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Expert Review</p>
                  <p className="text-sm text-muted-foreground">Our team reviews your application</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">2</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Personal Consultation</p>
                  <p className="text-sm text-muted-foreground">We'll call to discuss your options</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">3</span>
                </div>
                <div>
                  <p className="font-medium text-foreground">Custom Quote</p>
                  <p className="text-sm text-muted-foreground">Receive your personalized solar proposal</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <span>(555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>info@helpinghandsystems.com</span>
              </div>
            </div>

            <Button
              variant="outline"
              size="lg"
              className="gap-2"
              onClick={onStartOver}
              data-testid="button-start-over"
            >
              <Home className="h-5 w-5" />
              Return to Home
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
