import { Check } from "lucide-react";

interface ProgressIndicatorProps {
  currentStep: 1 | 2 | 3;
}

export function ProgressIndicator({ currentStep }: ProgressIndicatorProps) {
  const steps = [
    { number: 1, label: "Upload/Enter" },
    { number: 2, label: "Calculate" },
    { number: 3, label: "Results" },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto py-6 sm:py-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-border -z-10" />
        <div 
          className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500 -z-10"
          style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
        />
        
        {steps.map((step) => (
          <div key={step.number} className="flex flex-col items-center gap-2 bg-background px-2">
            <div 
              className={`
                h-10 w-10 rounded-full flex items-center justify-center font-semibold text-sm
                transition-all duration-300
                ${currentStep > step.number 
                  ? 'bg-primary text-primary-foreground' 
                  : currentStep === step.number
                  ? 'bg-primary text-primary-foreground ring-4 ring-primary/20'
                  : 'bg-muted text-muted-foreground'
                }
              `}
              data-testid={`progress-step-${step.number}`}
            >
              {currentStep > step.number ? (
                <Check className="h-5 w-5" />
              ) : (
                step.number
              )}
            </div>
            <span className={`text-xs sm:text-sm font-medium ${
              currentStep >= step.number ? 'text-foreground' : 'text-muted-foreground'
            }`}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
