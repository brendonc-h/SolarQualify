import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, Users, CheckCircle2, XCircle, Calendar, DollarSign } from "lucide-react";
import type { Lead } from "@shared/schema";
import { format } from "date-fns";
import { IntegrationManager } from "./IntegrationManager";

export function AdminDashboard() {
  const { data: leads, isLoading } = useQuery<Lead[]>({
    queryKey: ["/api/leads"],
  });

  const qualifiedLeads = leads?.filter(l => l.qualifies === "yes") || [];
  const notQualifiedLeads = leads?.filter(l => l.qualifies === "no") || [];

  const exportToCSV = () => {
    if (!leads || leads.length === 0) return;

    const headers = ["Name", "Email", "Phone", "City", "ZIP", "Monthly Bill", "Credit Score", "Qualified", "Entry Method", "Date"];
    const rows = leads.map(lead => [
      lead.fullName,
      lead.email,
      lead.phone,
      lead.city,
      lead.zipCode,
      lead.monthlyBill,
      lead.creditScore,
      lead.qualifies,
      lead.entryMethod,
      format(new Date(lead.createdAt), "MM/dd/yyyy"),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `solar-leads-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="h-8 w-48 bg-muted animate-pulse rounded" />
          <div className="grid sm:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-6">
                <div className="h-24 bg-muted animate-pulse rounded" />
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="space-y-8">
        {/* Integration Manager Section */}
        <IntegrationManager />

        {/* Leads Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Lead Dashboard</h1>
              <p className="text-muted-foreground mt-1">Manage and export solar qualification leads</p>
            </div>
            <Button onClick={exportToCSV} disabled={!leads || leads.length === 0} data-testid="button-export">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Leads</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-total-leads">
                  {leads?.length || 0}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[hsl(142,76%,45%)]/10 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-[hsl(142,76%,45%)]" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Qualified</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-qualified-leads">
                  {qualifiedLeads.length}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[hsl(25,90%,55%)]/10 flex items-center justify-center">
                <XCircle className="h-6 w-6 text-[hsl(25,90%,55%)]" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Not Qualified</p>
                <p className="text-2xl font-bold text-foreground" data-testid="text-not-qualified-leads">
                  {notQualifiedLeads.length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50 border-b">
                <tr>
                  <th className="text-left p-4 font-semibold text-sm">Name</th>
                  <th className="text-left p-4 font-semibold text-sm">Contact</th>
                  <th className="text-left p-4 font-semibold text-sm">Location</th>
                  <th className="text-left p-4 font-semibold text-sm">Bill/Credit</th>
                  <th className="text-left p-4 font-semibold text-sm">Status</th>
                  <th className="text-left p-4 font-semibold text-sm">Date</th>
                </tr>
              </thead>
              <tbody>
                {leads && leads.length > 0 ? (
                  leads.map((lead) => (
                    <tr key={lead.id} className="border-b hover-elevate" data-testid={`row-lead-${lead.id}`}>
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-foreground">{lead.fullName}</p>
                          <p className="text-sm text-muted-foreground">{lead.entryMethod}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">
                          <p className="text-foreground">{lead.email}</p>
                          <p className="text-muted-foreground">{lead.phone}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-sm">
                          <p className="text-foreground">{lead.city}</p>
                          <p className="text-muted-foreground">{lead.zipCode}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 text-sm">
                            <DollarSign className="h-3 w-3 text-muted-foreground" />
                            <span className="font-medium">{lead.monthlyBill}</span>
                          </div>
                          <span className="text-muted-foreground">•</span>
                          <span className="text-sm text-muted-foreground">{lead.creditScore}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge 
                          variant={lead.qualifies === "yes" ? "default" : "secondary"}
                          className={lead.qualifies === "yes" ? "bg-[hsl(142,76%,45%)] hover:bg-[hsl(142,76%,40%)]" : ""}
                        >
                          {lead.qualifies === "yes" ? "Qualified" : "Not Qualified"}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(lead.createdAt), "MM/dd/yyyy")}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      No leads yet. Start promoting your solar calculator!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
        </div>
      </div>
    </div>
  );
}
