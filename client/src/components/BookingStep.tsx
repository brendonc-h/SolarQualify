import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, TrendingDown, Zap, DollarSign, Sun, CheckCircle2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface BookingStepProps {
  monthlyBill: number;
  onScheduleCall: () => void;
  onBack: () => void;
}

export function BookingStep({ monthlyBill, onScheduleCall, onBack }: BookingStepProps) {
  // Calculate savings estimates
  const annualBill = monthlyBill * 12;
  const estimatedSavings = Math.round(annualBill * 0.75); // 75% savings estimate
  const monthlySavings = Math.round(estimatedSavings / 12);
  const systemSize = Math.round((monthlyBill / 150) * 8); // Rough estimate: 8kW per $150/month
  const twentyYearSavings = Math.round(estimatedSavings * 20 * 1.03); // Account for rate increases

  return (
    <div className="w-full max-w-3xl mx-auto py-8 px-4">
      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center space-y-2 bg-gradient-to-br from-primary/5 to-primary/10">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center mb-4">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold">Great News!</CardTitle>
          <CardDescription className="text-lg">
            You could save significantly with solar energy
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Bill Breakdown */}
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4 sm:p-6 space-y-4">
              <h3 className="text-lg sm:text-xl font-bold text-center mb-4">Your Savings Breakdown</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                      <Zap className="w-5 h-5 text-red-600" />
                    </div>
                    <div className="text-sm text-gray-600">Current Annual Cost</div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-red-600">
                    ${annualBill.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    ${monthlyBill}/month average
                  </div>
                </div>

                <div className="bg-white rounded-lg p-4 border-2 border-primary">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <TrendingDown className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="text-sm text-gray-600">Estimated Annual Savings</div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-green-600">
                    ${estimatedSavings.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    ${monthlySavings}/month average
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sun className="w-5 h-5 text-primary" />
                    <span className="font-semibold">Recommended System Size</span>
                  </div>
                  <span className="text-lg font-bold">{systemSize} kW</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <span className="font-semibold">20-Year Savings</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">
                    ${twentyYearSavings.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <span className="font-semibold">Upfront Cost</span>
                  </div>
                  <span className="text-lg font-bold text-primary">$0</span>
                </div>
              </div>
            </div>

            {/* Benefits List */}
            <div className="bg-primary/5 rounded-lg p-4 sm:p-6">
              <h4 className="font-bold text-base sm:text-lg mb-4">What's Included:</h4>
              <ul className="space-y-3">
                {[
                  "Free solar panel installation",
                  "25-year equipment warranty",
                  "Professional monitoring & maintenance",
                  "Federal tax credit assistance",
                  "Increased home value",
                  "Protection from rising energy costs",
                ].map((benefit, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA Section */}
            <div className="bg-gradient-to-br from-primary to-primary/80 rounded-lg p-6 sm:p-8 text-white text-center space-y-4">
              <Calendar className="w-10 h-10 sm:w-12 sm:h-12 mx-auto" />
              <h3 className="text-xl sm:text-2xl font-bold">Ready to Start Saving?</h3>
              <p className="text-sm sm:text-base text-primary-foreground/90">
                Schedule a free consultation with our solar experts to get your personalized quote
              </p>
              <Button
                size="lg"
                onClick={onScheduleCall}
                className="w-full h-14 text-lg font-semibold bg-white text-primary hover:bg-gray-100"
              >
                Schedule Your Free Consultation
              </Button>
            </div>

            {/* Back Button */}
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onBack}
              className="w-full h-12"
            >
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
