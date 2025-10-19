import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, DollarSign, FileText, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface BillStepProps {
  onContinue: (data: {
    monthlyBill: number;
    billFileName?: string;
    entryMethod: "upload" | "manual";
  }) => void;
  onBack: () => void;
  initialData?: {
    monthlyBill?: number;
    billFileName?: string;
  };
}

export function BillStep({ onContinue, onBack, initialData }: BillStepProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "manual">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [monthlyBill, setMonthlyBill] = useState(initialData?.monthlyBill?.toString() || "");
  const [error, setError] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        setError("Please upload a PDF, JPG, or PNG file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setError("Please select a file to upload");
      return;
    }

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/upload-bill", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const result = await response.json();
      
      onContinue({
        monthlyBill: result.monthlyBill || 150,
        billFileName: selectedFile.name,
        entryMethod: "upload",
      });
    } catch (err) {
      setError("Failed to process your bill. Please try manual entry.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualSubmit = () => {
    const billAmount = parseFloat(monthlyBill);
    
    if (!monthlyBill) {
      setError("Please enter your average monthly bill");
      return;
    }
    
    if (isNaN(billAmount) || billAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    
    if (billAmount < 50) {
      setError("Bill amount seems too low. Please verify.");
      return;
    }
    
    setError("");
    onContinue({
      monthlyBill: billAmount,
      entryMethod: "manual",
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files[0];
    if (file) {
      const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
      if (!validTypes.includes(file.type)) {
        setError("Please upload a PDF, JPG, or PNG file");
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4">
      <Card className="border-2 shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl font-bold">Electricity Bill</CardTitle>
          <CardDescription className="text-lg">
            Upload your bill or enter your average monthly amount
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "upload" | "manual")} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="upload" className="text-base">
                <Upload className="w-4 h-4 mr-2" />
                Upload Bill
              </TabsTrigger>
              <TabsTrigger value="manual" className="text-base">
                <DollarSign className="w-4 h-4 mr-2" />
                Enter Amount
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={cn(
                  "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                  selectedFile
                    ? "border-primary bg-primary/5"
                    : "border-gray-300 hover:border-primary/50"
                )}
              >
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileSelect}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    {selectedFile ? (
                      <>
                        <div className="text-lg font-semibold text-primary">
                          {selectedFile.name}
                        </div>
                        <p className="text-sm text-gray-600">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                        <Button type="button" variant="outline" size="sm">
                          Choose Different File
                        </Button>
                      </>
                    ) : (
                      <>
                        <div className="text-lg font-semibold">
                          Drop your bill here or click to browse
                        </div>
                        <p className="text-sm text-gray-600">
                          PDF, JPG, or PNG (Max 10MB)
                        </p>
                      </>
                    )}
                  </div>
                </label>
              </div>

              {error && (
                <p className="text-sm text-destructive font-medium text-center">{error}</p>
              )}

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={onBack}
                  className="flex-1 h-12"
                  disabled={isUploading}
                >
                  Back
                </Button>
                <Button
                  type="button"
                  size="lg"
                  onClick={handleUploadSubmit}
                  disabled={!selectedFile || isUploading}
                  className="flex-1 h-12 text-base font-semibold"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="manual" className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="monthlyBill" className="text-base font-semibold">
                  Average Monthly Bill
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    id="monthlyBill"
                    type="number"
                    step="0.01"
                    placeholder="150.00"
                    value={monthlyBill}
                    onChange={(e) => {
                      setMonthlyBill(e.target.value);
                      setError("");
                    }}
                    className={`h-14 pl-10 text-lg ${error ? "border-destructive" : ""}`}
                  />
                </div>
                {error && (
                  <p className="text-sm text-destructive font-medium">{error}</p>
                )}
                <p className="text-sm text-gray-600">
                  Enter your average monthly electricity bill amount
                </p>
              </div>

              <div className="flex gap-3">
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
                  type="button"
                  size="lg"
                  onClick={handleManualSubmit}
                  className="flex-1 h-12 text-base font-semibold"
                >
                  Continue
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
