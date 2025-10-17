import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { BillUpload } from "@/components/BillUpload";
import { ManualEntry } from "@/components/ManualEntry";
import { QualificationResult } from "@/components/QualificationResult";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { ThankYou } from "@/components/ThankYou";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { QualificationResult as QualificationResultType, InsertLead } from "@shared/schema";

type Step = "hero" | "upload" | "manual" | "qualification" | "leadCapture" | "thankYou";

export default function Home() {
  const [step, setStep] = useState<Step>("hero");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [qualificationData, setQualificationData] = useState<QualificationResultType | null>(null);
  const { toast } = useToast();

  const calculateQualificationMutation = useMutation({
    mutationFn: async (data: { monthlyBill: number; creditScore: number }) => {
      return await apiRequest<QualificationResultType>(
        "POST",
        "/api/calculate-qualification",
        data
      );
    },
    onSuccess: (result) => {
      setQualificationData(result);
      setStep("qualification");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to calculate qualification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitLeadMutation = useMutation({
    mutationFn: async (data: InsertLead) => {
      return await apiRequest("POST", "/api/leads", data);
    },
    onSuccess: () => {
      setStep("thankYou");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit your information. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (file: File) => {
    setSelectedFile(file);
  };

  const handleUploadContinue = async () => {
    if (!selectedFile) return;
    
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const result = await apiRequest<{ monthlyBill: number; creditScore: number }>(
        "POST",
        "/api/upload-bill",
        formData
      );
      calculateQualificationMutation.mutate(result);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process your bill. Please try manual entry.",
        variant: "destructive",
      });
    }
  };

  const handleManualSubmit = (data: { monthlyBill: number; creditScore: number }) => {
    calculateQualificationMutation.mutate(data);
  };

  const handleLeadSubmit = (data: InsertLead) => {
    submitLeadMutation.mutate(data);
  };

  const handleStartOver = () => {
    setStep("hero");
    setSelectedFile(null);
    setQualificationData(null);
  };

  const getCurrentStepNumber = (): 1 | 2 | 3 => {
    if (step === "hero" || step === "upload" || step === "manual") return 1;
    if (step === "qualification") return 2;
    return 3;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {step === "hero" ? (
        <Hero 
          onUploadClick={() => setStep("upload")}
          onManualClick={() => setStep("manual")}
        />
      ) : (
        <>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <ProgressIndicator currentStep={getCurrentStepNumber()} />
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
            <div className="max-w-2xl mx-auto">
              {step === "upload" && (
                <BillUpload
                  onFileSelect={handleFileUpload}
                  onContinue={handleUploadContinue}
                />
              )}

              {step === "manual" && (
                <ManualEntry onSubmit={handleManualSubmit} />
              )}

              {step === "qualification" && qualificationData && (
                <QualificationResult
                  result={qualificationData}
                  onContinue={() => setStep("leadCapture")}
                />
              )}

              {step === "leadCapture" && qualificationData && (
                <LeadCaptureForm
                  onSubmit={handleLeadSubmit}
                  isPending={submitLeadMutation.isPending}
                  prefilledData={{
                    monthlyBill: qualificationData.monthlyBill,
                    creditScore: qualificationData.creditScore,
                    qualifies: qualificationData.qualifies ? "yes" : "no",
                    billFileName: selectedFile?.name,
                    entryMethod: selectedFile ? "upload" : "manual",
                  }}
                />
              )}

              {step === "thankYou" && (
                <ThankYou onStartOver={handleStartOver} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
