import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Facebook, 
  Linkedin, 
  RefreshCw, 
  CheckCircle2, 
  XCircle,
  ExternalLink,
  AlertCircle
} from "lucide-react";
import { useState } from "react";

interface WebhookStatus {
  meta: {
    configured: boolean;
    verifyToken: string;
    appSecret: string;
  };
  tiktok: {
    configured: boolean;
    appSecret: string;
  };
  linkedin: {
    configured: boolean;
    clientSecret: string;
  };
}

interface LinkedInStatus {
  connected: boolean;
  expired: boolean;
  expiresAt: string | null;
}

interface MetaPage {
  pageId: string;
  connected: boolean;
}

export function IntegrationManager() {
  const queryClient = useQueryClient();
  const [syncingLinkedIn, setSyncingLinkedIn] = useState(false);

  // Fetch webhook configuration status
  const { data: webhookStatus } = useQuery<WebhookStatus>({
    queryKey: ["/api/webhooks/status"],
  });

  // Fetch LinkedIn connection status
  const { data: linkedInStatus } = useQuery<LinkedInStatus>({
    queryKey: ["/api/oauth/linkedin/status"],
  });

  // Fetch connected Meta pages
  const { data: metaPages } = useQuery<{ pages: MetaPage[] }>({
    queryKey: ["/api/oauth/meta/pages"],
  });

  // LinkedIn sync mutation
  const syncLinkedIn = async () => {
    setSyncingLinkedIn(true);
    try {
      const response = await fetch("/api/linkedin/sync", {
        method: "POST",
      });
      const data = await response.json();
      return data;
    } finally {
      setSyncingLinkedIn(false);
    }
  };

  const linkedInSyncMutation = useMutation({
    mutationFn: syncLinkedIn,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/leads"] });
      alert(`Successfully synced ${data.leadsProcessed} new lead(s) from LinkedIn`);
    },
    onError: () => {
      alert("Failed to sync LinkedIn leads. Please check your connection.");
    },
  });

  const handleMetaConnect = () => {
    window.location.href = "/api/oauth/meta/start";
  };

  const handleLinkedInConnect = () => {
    window.location.href = "/api/oauth/linkedin/start";
  };

  const handleLinkedInSync = () => {
    linkedInSyncMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Ad Platform Integrations</h2>
        <p className="text-muted-foreground mt-1">
          Connect your ad accounts to automatically capture leads
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Meta/Facebook Card */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Facebook className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">Facebook</h3>
                  <p className="text-xs text-muted-foreground">Lead Ads</p>
                </div>
              </div>
              {webhookStatus?.meta.configured ? (
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <XCircle className="h-3 w-3 mr-1" />
                  Not Setup
                </Badge>
              )}
            </div>

            <div className="text-sm space-y-2">
              {metaPages && metaPages.pages.length > 0 ? (
                <div>
                  <p className="text-muted-foreground mb-1">Connected Pages:</p>
                  <p className="font-medium">{metaPages.pages.length} page(s)</p>
                </div>
              ) : (
                <p className="text-muted-foreground">No pages connected</p>
              )}
            </div>

            <Button 
              onClick={handleMetaConnect}
              className="w-full"
              variant={metaPages && metaPages.pages.length > 0 ? "outline" : "default"}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              {metaPages && metaPages.pages.length > 0 ? "Add More Pages" : "Connect Facebook"}
            </Button>

            {!webhookStatus?.meta.configured && (
              <div className="flex items-start gap-2 p-3 bg-amber-500/10 rounded-lg">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Configure environment variables first
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* TikTok Card */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-black/10 dark:bg-white/10 flex items-center justify-center">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">TikTok</h3>
                  <p className="text-xs text-muted-foreground">Lead Generation</p>
                </div>
              </div>
              {webhookStatus?.tiktok.configured ? (
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Active
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <XCircle className="h-3 w-3 mr-1" />
                  Not Setup
                </Badge>
              )}
            </div>

            <div className="text-sm space-y-2">
              <p className="text-muted-foreground">
                {webhookStatus?.tiktok.configured 
                  ? "Webhook configured and ready" 
                  : "Webhook not configured"}
              </p>
            </div>

            <Button 
              onClick={() => window.open("https://developers.tiktok.com/", "_blank")}
              className="w-full"
              variant="outline"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              TikTok Developer Portal
            </Button>

            {!webhookStatus?.tiktok.configured && (
              <div className="flex items-start gap-2 p-3 bg-amber-500/10 rounded-lg">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Configure environment variables first
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* LinkedIn Card */}
        <Card className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600/10 flex items-center justify-center">
                  <Linkedin className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">LinkedIn</h3>
                  <p className="text-xs text-muted-foreground">Lead Gen Forms</p>
                </div>
              </div>
              {linkedInStatus?.connected && !linkedInStatus?.expired ? (
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : linkedInStatus?.expired ? (
                <Badge variant="destructive">
                  <XCircle className="h-3 w-3 mr-1" />
                  Expired
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <XCircle className="h-3 w-3 mr-1" />
                  Not Connected
                </Badge>
              )}
            </div>

            <div className="text-sm space-y-2">
              {linkedInStatus?.connected ? (
                <div>
                  <p className="text-muted-foreground mb-1">Status:</p>
                  <p className="font-medium">
                    {linkedInStatus.expired ? "Token expired" : "Ready to sync"}
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground">Not connected</p>
              )}
            </div>

            {linkedInStatus?.connected && !linkedInStatus?.expired ? (
              <Button 
                onClick={handleLinkedInSync}
                className="w-full"
                disabled={syncingLinkedIn}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${syncingLinkedIn ? "animate-spin" : ""}`} />
                {syncingLinkedIn ? "Syncing..." : "Sync Leads"}
              </Button>
            ) : (
              <Button 
                onClick={handleLinkedInConnect}
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Connect LinkedIn
              </Button>
            )}

            {!webhookStatus?.linkedin.configured && (
              <div className="flex items-start gap-2 p-3 bg-amber-500/10 rounded-lg">
                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  Configure environment variables first
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Setup Instructions */}
      <Card className="p-6 bg-muted/30">
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-blue-500" />
            Setup Instructions
          </h3>
          <div className="text-sm text-muted-foreground space-y-2">
            <p>
              To enable ad platform integrations, you need to configure environment variables
              and set up developer apps for each platform.
            </p>
            <div className="flex gap-2 mt-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open("/INTEGRATION_SETUP.md", "_blank")}
              >
                View Setup Guide
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.open("/.env.example", "_blank")}
              >
                View .env Example
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
