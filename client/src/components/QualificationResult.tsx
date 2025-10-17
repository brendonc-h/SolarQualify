import { CheckCircle2, XCircle, ArrowRight, ArrowLeft, Sun, DollarSign, TrendingDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { QualificationResult } from "@shared/schema";

interface QualificationResultProps {
  result: QualificationResult;
  onContinue: () => void;
  onBack: () => void;
}

export function QualificationResult({ result, onContinue, onBack }: QualificationResultProps) {
  const estimatedSavings = Math.round(result.monthlyBill * 0.7);
  const annualSavings = estimatedSavings * 12;

  return (
    <div className="space-y-6">
      <Card className={`p-6 sm:p-8 ${result.qualifies ? 'border-[hsl(142,76%,45%)]' : 'border-[hsl(25,90%,55%)]'}`}>
        <div className="text-center space-y-4">
          <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${
            result.qualifies 
              ? 'bg-[hsl(142,76%,45%)]/10' 
              : 'bg-[hsl(25,90%,55%)]/10'
          }`}>
            {result.qualifies ? (
              <CheckCircle2 className="h-12 w-12 text-[hsl(142,76%,45%)]" data-testid="icon-qualified" />
            ) : (
              <XCircle className="h-12 w-12 text-[hsl(25,90%,55%)]" data-testid="icon-not-qualified" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className={`text-2xl sm:text-3xl font-bold ${
              result.qualifies ? 'text-[hsl(142,76%,45%)]' : 'text-[hsl(25,90%,55%)]'
            }`}>
              {result.qualifies ? 'Congratulations!' : 'Not Quite There'}
            </h2>
            <p className="text-base sm:text-lg text-foreground" data-testid="text-qualification-message">
              {result.message}
            </p>
          </div>
        </div>
      </Card>

      {result.qualifies && (
        <Card className="p-6 sm:p-8 bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Your Potential Savings</h3>
              <p className="text-sm text-muted-foreground">
                Based on your ${result.monthlyBill}/month electricity bill
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-background rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Sun className="h-4 w-4" />
                  <span className="text-sm font-medium">Current Bill</span>
                </div>
                <p className="text-2xl font-bold text-foreground" data-testid="text-current-bill">
                  ${result.monthlyBill}
                </p>
                <p className="text-xs text-muted-foreground">per month</p>
              </div>

              <div className="bg-background rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-sm font-medium">New Bill</span>
                </div>
                <p className="text-2xl font-bold text-primary" data-testid="text-new-bill">
                  ${result.monthlyBill - estimatedSavings}
                </p>
                <p className="text-xs text-muted-foreground">per month</p>
              </div>

              <div className="bg-background rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-sm font-medium">Annual Savings</span>
                </div>
                <p className="text-2xl font-bold text-[hsl(142,76%,45%)]" data-testid="text-annual-savings">
                  ${annualSavings}
                </p>
                <p className="text-xs text-muted-foreground">per year</p>
              </div>
            </div>

            <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
              <p className="text-sm text-center text-foreground">
                <span className="font-semibold">Zero upfront costs</span> • Pay only when your system saves you money
              </p>
            </div>
          </div>
        </Card>
      )}

      <div className="flex gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={onBack}
          className="gap-2"
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <Button
          size="lg"
          className="flex-1 gap-2"
          onClick={onContinue}
          data-testid="button-continue-results"
        >
          {result.qualifies ? 'Complete Your Application' : 'Explore Other Options'}
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>

      {!result.qualifies && (
        <p className="text-sm text-center text-muted-foreground">
          We're here to help! Our team can discuss alternative financing options.
        </p>
      )}
    </div>
  );
}
