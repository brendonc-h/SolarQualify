import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { manualEntrySchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { DollarSign, ArrowLeft } from "lucide-react";

interface ManualEntryProps {
  onSubmit: (data: z.infer<typeof manualEntrySchema>) => void;
  onBack: () => void;
}

export function ManualEntry({ onSubmit, onBack }: ManualEntryProps) {
  const form = useForm<z.infer<typeof manualEntrySchema>>({
    resolver: zodResolver(manualEntrySchema),
    defaultValues: {
      monthlyBill: 0,
      creditScore: 700,
    },
  });

  const creditRanges = [
    { value: "750", label: "Excellent (750+)", score: 780 },
    { value: "700", label: "Good (700-749)", score: 725 },
    { value: "650", label: "Fair (650-699)", score: 675 },
    { value: "600", label: "Poor (600-649)", score: 625 },
    { value: "below", label: "Below 600", score: 550 },
  ];

  return (
    <Card className="p-6 sm:p-8">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">Enter Your Information</h2>
          <p className="text-muted-foreground">
            Tell us about your electricity usage and credit profile
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="monthlyBill"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">
                    Average Monthly Electricity Bill
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="150"
                        className="pl-10 text-lg h-12"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        data-testid="input-monthly-bill"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="creditScore"
              render={({ field }) => (
                <FormItem className="space-y-4">
                  <FormLabel className="text-base font-medium">
                    Credit Score Range
                  </FormLabel>
                  <FormControl>
                    <RadioGroup
                      value={field.value.toString()}
                      onValueChange={(value) => {
                        const range = creditRanges.find(r => r.value === value);
                        field.onChange(range?.score || 700);
                      }}
                      className="space-y-3"
                    >
                      {creditRanges.map((range) => (
                        <label
                          key={range.value}
                          className="flex items-center gap-3 p-4 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-accent/50 cursor-pointer transition-all"
                          data-testid={`radio-credit-${range.value}`}
                        >
                          <RadioGroupItem value={range.value} />
                          <span className="font-medium text-foreground flex-1">
                            {range.label}
                          </span>
                        </label>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3">
              <Button
                type="button"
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
                type="submit"
                size="lg"
                className="flex-1"
                data-testid="button-submit-manual"
              >
                Check Qualification
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </Card>
  );
}
