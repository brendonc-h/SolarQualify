import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Home, Sun, CloudRain, Cloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddressStepProps {
  onContinue: (data: {
    address: string;
    city: string;
    roofType: string;
    shading: string;
  }) => void;
  onBack: () => void;
  initialData?: {
    address?: string;
    city?: string;
    roofType?: string;
    shading?: string;
  };
}

const roofTypes = [
  { value: "asphalt", label: "Asphalt Shingles", icon: "🏠" },
  { value: "metal", label: "Metal", icon: "🔩" },
  { value: "tile", label: "Tile", icon: "🧱" },
  { value: "flat", label: "Flat", icon: "📦" },
];

const shadingOptions = [
  { value: "none", label: "No Shading", icon: Sun, color: "text-yellow-500" },
  { value: "some", label: "Some Shading", icon: Cloud, color: "text-blue-400" },
  { value: "lots", label: "Lots of Shading", icon: CloudRain, color: "text-gray-500" },
];

export function AddressStep({ onContinue, onBack, initialData }: AddressStepProps) {
  const [address, setAddress] = useState(initialData?.address || "");
  const [city, setCity] = useState(initialData?.city || "");
  const [roofType, setRoofType] = useState(initialData?.roofType || "");
  const [shading, setShading] = useState(initialData?.shading || "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Record<string, string> = {};
    
    if (!address.trim()) newErrors.address = "Address is required";
    if (!city.trim()) newErrors.city = "City is required";
    if (!roofType) newErrors.roofType = "Please select a roof type";
    if (!shading) newErrors.shading = "Please select shading level";
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    onContinue({ address, city, roofType, shading });
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-8 px-4">
      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Home className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Property Details</CardTitle>
          <CardDescription className="text-lg">
            Tell us about your home to calculate your solar potential
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Address Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address" className="text-base font-semibold">
                  Street Address
                </Label>
                <Input
                  id="address"
                  type="text"
                  placeholder="123 Main Street"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    setErrors({ ...errors, address: "" });
                  }}
                  className={`h-12 ${errors.address ? "border-destructive" : ""}`}
                />
                {errors.address && (
                  <p className="text-sm text-destructive font-medium">{errors.address}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="city" className="text-base font-semibold">
                  City
                </Label>
                <Input
                  id="city"
                  type="text"
                  placeholder="Austin"
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setErrors({ ...errors, city: "" });
                  }}
                  className={`h-12 ${errors.city ? "border-destructive" : ""}`}
                />
                {errors.city && (
                  <p className="text-sm text-destructive font-medium">{errors.city}</p>
                )}
              </div>
            </div>

            {/* Roof Type Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Roof Type</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {roofTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => {
                      setRoofType(type.value);
                      setErrors({ ...errors, roofType: "" });
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 sm:p-4 rounded-lg border-2 transition-all hover:border-primary/50",
                      roofType === type.value
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <span className="text-2xl sm:text-3xl mb-2">{type.icon}</span>
                    <span className="text-xs sm:text-sm font-medium text-center">{type.label}</span>
                  </button>
                ))}
              </div>
              {errors.roofType && (
                <p className="text-sm text-destructive font-medium">{errors.roofType}</p>
              )}
            </div>

            {/* Shading Selection */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Roof Shading</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {shadingOptions.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setShading(option.value);
                        setErrors({ ...errors, shading: "" });
                      }}
                      className={cn(
                        "flex flex-col items-center justify-center p-4 sm:p-6 rounded-lg border-2 transition-all hover:border-primary/50",
                        shading === option.value
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-gray-200 hover:bg-gray-50"
                      )}
                    >
                      <Icon className={cn("w-8 h-8 sm:w-10 sm:h-10 mb-2 sm:mb-3", option.color)} />
                      <span className="text-xs sm:text-sm font-medium text-center">{option.label}</span>
                    </button>
                  );
                })}
              </div>
              {errors.shading && (
                <p className="text-sm text-destructive font-medium">{errors.shading}</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onBack}
                className="flex-1 h-12"
              >
                Back
              </Button>
              <Button
                type="submit"
                size="lg"
                className="flex-1 h-12 text-base font-semibold"
              >
                Continue
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
