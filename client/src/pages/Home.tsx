import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { ZipCodeStep } from "@/components/ZipCodeStep";
import { AddressStep } from "@/components/AddressStep";
import { ContactInfoStep } from "@/components/ContactInfoStep";
import { BillStep } from "@/components/BillStep";
import { BookingStep } from "@/components/BookingStep";
import { ThankYou } from "@/components/ThankYou";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { InsertLead } from "@shared/schema";

type Step = "zipCode" | "address" | "contact" | "bill" | "booking" | "thankYou";

interface FormData {
  zipCode: string;
  address: string;
  city: string;
  roofType: string;
  shading: string;
  fullName: string;
  email: string;
  phone: string;
  monthlyBill: number;
  billFileName?: string;
  entryMethod: "upload" | "manual";
}

export default function Home() {
  const [step, setStep] = useState<Step>("zipCode");
  const [formData, setFormData] = useState<Partial<FormData>>({});
  const { toast } = useToast();

  const submitLeadMutation = useMutation({
    mutationFn: async (data: InsertLead) => {
      const response = await apiRequest("POST", "/api/leads", data);
      return await response.json();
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

  const handleZipCodeContinue = (zipCode: string) => {
    setFormData({ ...formData, zipCode });
    setStep("address");
  };

  const handleAddressContinue = (data: {
    address: string;
    city: string;
    roofType: string;
    shading: string;
  }) => {
    setFormData({ ...formData, ...data });
    setStep("contact");
  };

  const handleContactContinue = (data: {
    fullName: string;
    email: string;
    phone: string;
  }) => {
    setFormData({ ...formData, ...data });
    setStep("bill");
  };

  const handleBillContinue = (data: {
    monthlyBill: number;
    billFileName?: string;
    entryMethod: "upload" | "manual";
  }) => {
    setFormData({ ...formData, ...data });
    setStep("booking");
  };

  const handleScheduleCall = () => {
    // Submit the lead data
    const leadData: InsertLead = {
      fullName: formData.fullName!,
      email: formData.email!,
      phone: formData.phone!,
      address: formData.address!,
      city: formData.city!,
      zipCode: formData.zipCode!,
      monthlyBill: formData.monthlyBill!,
      creditScore: 700, // Default for now
      qualifies: "yes",
      billFileName: formData.billFileName,
      entryMethod: formData.entryMethod!,
      roofType: formData.roofType,
      shading: formData.shading,
    };
    submitLeadMutation.mutate(leadData);
  };

  const handleStartOver = () => {
    setStep("zipCode");
    setFormData({});
  };

  const handleBack = () => {
    const stepOrder: Step[] = ["zipCode", "address", "contact", "bill", "booking"];
    const currentIndex = stepOrder.indexOf(step);
    if (currentIndex > 0) {
      setStep(stepOrder[currentIndex - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        {step === "zipCode" && (
          <ZipCodeStep
            onContinue={handleZipCodeContinue}
            initialValue={formData.zipCode}
          />
        )}

        {step === "address" && (
          <AddressStep
            onContinue={handleAddressContinue}
            onBack={handleBack}
            initialData={{
              address: formData.address,
              city: formData.city,
              roofType: formData.roofType,
              shading: formData.shading,
            }}
          />
        )}

        {step === "contact" && (
          <ContactInfoStep
            onContinue={handleContactContinue}
            onBack={handleBack}
            initialData={{
              fullName: formData.fullName,
              email: formData.email,
              phone: formData.phone,
            }}
          />
        )}

        {step === "bill" && (
          <BillStep
            onContinue={handleBillContinue}
            onBack={handleBack}
            initialData={{
              monthlyBill: formData.monthlyBill,
              billFileName: formData.billFileName,
            }}
          />
        )}

        {step === "booking" && formData.monthlyBill && (
          <BookingStep
            monthlyBill={formData.monthlyBill}
            onScheduleCall={handleScheduleCall}
            onBack={handleBack}
          />
        )}

        {step === "thankYou" && (
          <ThankYou onStartOver={handleStartOver} />
        )}
      </div>
    </div>
  );
}
