import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { insertLeadSchema } from "@shared/schema";
import { mapLinkedInLeadToSchema, validateMappedLead } from "./lead-mapper";

// Environment variables
const META_APP_ID = process.env.META_APP_ID || "";
const META_APP_SECRET = process.env.META_APP_SECRET || "";
const META_REDIRECT_URI = process.env.META_REDIRECT_URI || "http://localhost:5001/api/oauth/meta/callback";

const LINKEDIN_CLIENT_ID = process.env.LINKEDIN_CLIENT_ID || "";
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET || "";
const LINKEDIN_REDIRECT_URI = process.env.LINKEDIN_REDIRECT_URI || "http://localhost:5001/api/oauth/linkedin/callback";

// In-memory storage for OAuth tokens (use database in production)
interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  pageId?: string;
  accountId?: string;
}

const oauthTokens = new Map<string, OAuthTokens>();

/**
 * Register OAuth routes for Meta and LinkedIn
 */
export function registerOAuthRoutes(app: Express) {
  // ============================================
  // META/FACEBOOK OAUTH FLOW
  // ============================================

  /**
   * GET /api/oauth/meta/start - Initiate Meta OAuth flow
   * Redirects user to Facebook login
   */
  app.get("/api/oauth/meta/start", (req: Request, res: Response) => {
    const scopes = [
      "pages_manage_ads",
      "pages_read_engagement",
      "leads_retrieval",
    ].join(",");

    const authUrl = `https://www.facebook.com/v18.0/dialog/oauth?` +
      `client_id=${META_APP_ID}` +
      `&redirect_uri=${encodeURIComponent(META_REDIRECT_URI)}` +
      `&scope=${scopes}` +
      `&state=${Math.random().toString(36).substring(7)}`;

    res.redirect(authUrl);
  });

  /**
   * GET /api/oauth/meta/callback - Handle Meta OAuth callback
   * Exchange code for access token and subscribe to Page webhooks
   */
  app.get("/api/oauth/meta/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string;
    const error = req.query.error as string;

    if (error) {
      console.error("Meta OAuth error:", error);
      return res.status(400).send(`OAuth error: ${error}`);
    }

    if (!code) {
      return res.status(400).send("No authorization code provided");
    }

    try {
      // Exchange code for access token
      const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?` +
        `client_id=${META_APP_ID}` +
        `&client_secret=${META_APP_SECRET}` +
        `&redirect_uri=${encodeURIComponent(META_REDIRECT_URI)}` +
        `&code=${code}`;

      const tokenResponse = await fetch(tokenUrl);
      const tokenData = await tokenResponse.json();

      if (tokenData.error) {
        throw new Error(tokenData.error.message);
      }

      const accessToken = tokenData.access_token;

      // Get user's pages
      const pagesUrl = `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`;
      const pagesResponse = await fetch(pagesUrl);
      const pagesData = await pagesResponse.json();

      if (!pagesData.data || pagesData.data.length === 0) {
        return res.status(400).send("No pages found. Please make sure you have a Facebook Page.");
      }

      // Store tokens for each page
      for (const page of pagesData.data) {
        oauthTokens.set(`meta_page_${page.id}`, {
          accessToken: page.access_token,
          pageId: page.id,
        });

        // Subscribe page to leadgen webhooks
        const subscribeUrl = `https://graph.facebook.com/v18.0/${page.id}/subscribed_apps?` +
          `subscribed_fields=leadgen` +
          `&access_token=${page.access_token}`;

        await fetch(subscribeUrl, { method: "POST" });
        console.log(`Subscribed page ${page.id} (${page.name}) to leadgen webhooks`);
      }

      res.send(`
        <html>
          <body>
            <h1>✅ Successfully connected ${pagesData.data.length} Facebook Page(s)</h1>
            <ul>
              ${pagesData.data.map((p: any) => `<li>${p.name}</li>`).join("")}
            </ul>
            <p>You can now close this window.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("Meta OAuth callback error:", error);
      res.status(500).send(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });

  /**
   * GET /api/oauth/meta/pages - List connected Facebook pages
   */
  app.get("/api/oauth/meta/pages", (req: Request, res: Response) => {
    const pages = Array.from(oauthTokens.entries())
      .filter(([key]) => key.startsWith("meta_page_"))
      .map(([key, value]) => ({
        pageId: value.pageId,
        connected: true,
      }));

    res.json({ pages });
  });

  // ============================================
  // LINKEDIN OAUTH FLOW
  // ============================================

  /**
   * GET /api/oauth/linkedin/start - Initiate LinkedIn OAuth flow
   */
  app.get("/api/oauth/linkedin/start", (req: Request, res: Response) => {
    const scopes = ["r_ads", "r_ads_leadgen_automation"].join(" ");
    const state = Math.random().toString(36).substring(7);

    const authUrl = `https://www.linkedin.com/oauth/v2/authorization?` +
      `response_type=code` +
      `&client_id=${LINKEDIN_CLIENT_ID}` +
      `&redirect_uri=${encodeURIComponent(LINKEDIN_REDIRECT_URI)}` +
      `&scope=${encodeURIComponent(scopes)}` +
      `&state=${state}`;

    res.redirect(authUrl);
  });

  /**
   * GET /api/oauth/linkedin/callback - Handle LinkedIn OAuth callback
   */
  app.get("/api/oauth/linkedin/callback", async (req: Request, res: Response) => {
    const code = req.query.code as string;
    const error = req.query.error as string;

    if (error) {
      console.error("LinkedIn OAuth error:", error);
      return res.status(400).send(`OAuth error: ${error}`);
    }

    if (!code) {
      return res.status(400).send("No authorization code provided");
    }

    try {
      // Exchange code for access token
      const tokenUrl = "https://www.linkedin.com/oauth/v2/accessToken";
      const params = new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: LINKEDIN_CLIENT_ID,
        client_secret: LINKEDIN_CLIENT_SECRET,
        redirect_uri: LINKEDIN_REDIRECT_URI,
      });

      const tokenResponse = await fetch(tokenUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });

      const tokenData = await tokenResponse.json();

      if (tokenData.error) {
        throw new Error(tokenData.error_description || tokenData.error);
      }

      // Store tokens
      oauthTokens.set("linkedin_main", {
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: Date.now() + tokenData.expires_in * 1000,
      });

      console.log("LinkedIn OAuth successful");

      res.send(`
        <html>
          <body>
            <h1>✅ Successfully connected LinkedIn</h1>
            <p>You can now sync leads from LinkedIn Lead Gen Forms.</p>
            <p>You can close this window.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("LinkedIn OAuth callback error:", error);
      res.status(500).send(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });

  /**
   * POST /api/linkedin/sync - Manually sync leads from LinkedIn
   * This polls the LinkedIn API for new leads
   */
  app.post("/api/linkedin/sync", async (req: Request, res: Response) => {
    try {
      const tokens = oauthTokens.get("linkedin_main");

      if (!tokens || !tokens.accessToken) {
        return res.status(401).json({ error: "LinkedIn not connected. Please authenticate first." });
      }

      // Check if token is expired
      if (tokens.expiresAt && Date.now() > tokens.expiresAt) {
        return res.status(401).json({ error: "LinkedIn token expired. Please re-authenticate." });
      }

      // Get ad accounts
      const accountsUrl = "https://api.linkedin.com/v2/adAccountsV2?q=search&search=(status:(values:List(ACTIVE)))";
      const accountsResponse = await fetch(accountsUrl, {
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
          "LinkedIn-Version": "202310",
        },
      });

      const accountsData = await accountsResponse.json();

      if (!accountsData.elements || accountsData.elements.length === 0) {
        return res.json({ message: "No ad accounts found", leadsProcessed: 0 });
      }

      let totalLeadsProcessed = 0;

      // For each ad account, get lead forms and responses
      for (const account of accountsData.elements) {
        const accountId = account.id;

        // Get lead forms for this account
        const formsUrl = `https://api.linkedin.com/v2/leadForms?q=account&account=${encodeURIComponent(accountId)}`;
        const formsResponse = await fetch(formsUrl, {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            "LinkedIn-Version": "202310",
          },
        });

        const formsData = await formsResponse.json();

        if (!formsData.elements) continue;

        // For each form, get responses
        for (const form of formsData.elements) {
          const formId = form.id;

          // Get form responses (leads)
          const responsesUrl = `https://api.linkedin.com/v2/leadFormResponses?q=owner&owner=${encodeURIComponent(formId)}`;
          const responsesResponse = await fetch(responsesUrl, {
            headers: {
              Authorization: `Bearer ${tokens.accessToken}`,
              "LinkedIn-Version": "202310",
            },
          });

          const responsesData = await responsesResponse.json();

          if (!responsesData.elements) continue;

          // Process each lead
          for (const response of responsesData.elements) {
            const mappedLead = mapLinkedInLeadToSchema(response);
            const validation = validateMappedLead(mappedLead);

            if (!validation.valid) {
              console.warn(`LinkedIn lead ${response.id} missing fields:`, validation.missing);
              continue;
            }

            try {
              const validatedLead = insertLeadSchema.parse(mappedLead);
              const { lead, isNew } = await storage.createOrUpdateLead(validatedLead);
              
              if (isNew) {
                totalLeadsProcessed++;
                console.log(`LinkedIn lead created: ${lead.id}`);
              }
            } catch (error) {
              console.error(`Failed to save LinkedIn lead:`, error);
            }
          }
        }
      }

      res.json({
        success: true,
        leadsProcessed: totalLeadsProcessed,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("LinkedIn sync error:", error);
      res.status(500).json({ error: "Failed to sync LinkedIn leads" });
    }
  });

  /**
   * GET /api/oauth/linkedin/status - Check LinkedIn connection status
   */
  app.get("/api/oauth/linkedin/status", (req: Request, res: Response) => {
    const tokens = oauthTokens.get("linkedin_main");
    const connected = !!tokens && !!tokens.accessToken;
    const expired = tokens?.expiresAt ? Date.now() > tokens.expiresAt : false;

    res.json({
      connected,
      expired,
      expiresAt: tokens?.expiresAt ? new Date(tokens.expiresAt).toISOString() : null,
    });
  });

  // ============================================
  // DISCONNECT ROUTES
  // ============================================

  /**
   * POST /api/oauth/meta/disconnect - Disconnect Meta integration
   */
  app.post("/api/oauth/meta/disconnect", (req: Request, res: Response) => {
    const pageId = req.body.pageId;

    if (pageId) {
      oauthTokens.delete(`meta_page_${pageId}`);
      res.json({ success: true, message: `Disconnected page ${pageId}` });
    } else {
      // Disconnect all Meta pages
      const keys = Array.from(oauthTokens.keys()).filter(k => k.startsWith("meta_page_"));
      keys.forEach(k => oauthTokens.delete(k));
      res.json({ success: true, message: `Disconnected ${keys.length} page(s)` });
    }
  });

  /**
   * POST /api/oauth/linkedin/disconnect - Disconnect LinkedIn integration
   */
  app.post("/api/oauth/linkedin/disconnect", (req: Request, res: Response) => {
    oauthTokens.delete("linkedin_main");
    res.json({ success: true, message: "Disconnected LinkedIn" });
  });
}
