import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";

interface ZipCodeStepProps {
  onContinue: (zipCode: string) => void;
  initialValue?: string;
}

export function ZipCodeStep({ onContinue, initialValue = "" }: ZipCodeStepProps) {
  const [zipCode, setZipCode] = useState(initialValue);
  const [error, setError] = useState("");

  const validateZipCode = (zip: string) => {
    const zipRegex = /^\d{5}$/;
    return zipRegex.test(zip);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!zipCode) {
      setError("Please enter your zip code");
      return;
    }
    
    if (!validateZipCode(zipCode)) {
      setError("Please enter a valid 5-digit zip code");
      return;
    }
    
    setError("");
    onContinue(zipCode);
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 5);
    setZipCode(value);
    setError("");
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4">
      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <MapPin className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Let's Get Started</CardTitle>
          <CardDescription className="text-lg">
            Enter your zip code to see if solar is available in your area
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="zipCode" className="text-base font-semibold">
                Zip Code
              </Label>
              <Input
                id="zipCode"
                type="text"
                inputMode="numeric"
                placeholder="Enter 5-digit zip code"
                value={zipCode}
                onChange={handleZipChange}
                className={`text-lg h-14 text-center text-2xl font-semibold ${
                  error ? "border-destructive" : ""
                }`}
                autoFocus
              />
              {error && (
                <p className="text-sm text-destructive font-medium">{error}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full h-14 text-lg font-semibold"
            >
              Continue
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
