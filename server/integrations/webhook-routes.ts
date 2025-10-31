import type { Express, Request, Response } from "express";
import express from "express";
import { storage } from "../storage";
import { insertLeadSchema } from "@shared/schema";
import { z } from "zod";
import {
  verifyMetaSignature,
  verifyTikTokSignature,
  verifyLinkedInSignature,
} from "./webhook-verification";
import {
  mapMetaLeadToSchema,
  mapTikTokLeadToSchema,
  mapLinkedInLeadToSchema,
  validateMappedLead,
} from "./lead-mapper";

// Environment variables - these should be set in your .env file
const META_APP_SECRET = process.env.META_APP_SECRET || "";
const META_VERIFY_TOKEN = process.env.META_VERIFY_TOKEN || "";
const TIKTOK_APP_SECRET = process.env.TIKTOK_APP_SECRET || "";
const LINKEDIN_CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET || "";

/**
 * Register webhook routes for Meta/Facebook, TikTok, and LinkedIn
 */
export function registerWebhookRoutes(app: Express) {
  // ============================================
  // META/FACEBOOK LEAD ADS WEBHOOKS
  // ============================================

  /**
   * GET /api/webhooks/meta - Webhook verification endpoint
   * Facebook will call this to verify your webhook URL
   */
  app.get("/api/webhooks/meta", (req: Request, res: Response) => {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === META_VERIFY_TOKEN) {
      console.log("Meta webhook verified successfully");
      res.status(200).send(challenge);
    } else {
      console.error("Meta webhook verification failed");
      res.status(403).send("Forbidden");
    }
  });

  /**
   * POST /api/webhooks/meta - Receive lead events from Facebook
   * Requires raw body for signature verification
   */
  app.post(
    "/api/webhooks/meta",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      try {
        const signature = req.headers["x-hub-signature-256"] as string;
        const rawBody = req.body;

        // Verify signature
        if (!verifyMetaSignature(rawBody, signature, META_APP_SECRET)) {
          console.error("Meta webhook signature verification failed");
          return res.status(401).json({ error: "Invalid signature" });
        }

        // Parse the body
        const body = JSON.parse(rawBody.toString());

        // Process each entry
        for (const entry of body.entry || []) {
          for (const change of entry.changes || []) {
            if (change.field === "leadgen") {
              const leadgenId = change.value.leadgen_id;
              const pageId = change.value.page_id;
              const formId = change.value.form_id;

              console.log(`Received Meta lead: ${leadgenId} from page ${pageId}, form ${formId}`);

              // In production, you would fetch the full lead data using the Graph API:
              // GET /{leadgen-id}?access_token={page-access-token}
              // For now, we'll use the webhook data if available
              if (change.value.field_data) {
                const mappedLead = mapMetaLeadToSchema(change.value);
                const validation = validateMappedLead(mappedLead);

                if (!validation.valid) {
                  console.warn(`Meta lead ${leadgenId} missing fields:`, validation.missing);
                  // You could store incomplete leads separately or skip them
                }

                try {
                  const validatedLead = insertLeadSchema.parse(mappedLead);
                  const { lead, isNew } = await storage.createOrUpdateLead(validatedLead);
                  console.log(`Meta lead ${isNew ? "created" : "updated"}: ${lead.id}`);
                } catch (error) {
                  console.error(`Failed to save Meta lead ${leadgenId}:`, error);
                }
              }
            }
          }
        }

        res.status(200).json({ success: true });
      } catch (error) {
        console.error("Error processing Meta webhook:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // ============================================
  // TIKTOK LEAD GENERATION WEBHOOKS
  // ============================================

  /**
   * POST /api/webhooks/tiktok - Receive lead events from TikTok
   */
  app.post(
    "/api/webhooks/tiktok",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      try {
        const signature = req.headers["x-tt-signature"] as string;
        const rawBody = req.body.toString();

        // Verify signature
        if (!verifyTikTokSignature(rawBody, signature, TIKTOK_APP_SECRET)) {
          console.error("TikTok webhook signature verification failed");
          return res.status(401).json({ error: "Invalid signature" });
        }

        const body = JSON.parse(rawBody);

        // Handle different event types
        if (body.event === "lead.create") {
          const leadData = body.data;
          const leadId = leadData.lead_id;

          console.log(`Received TikTok lead: ${leadId}`);

          const mappedLead = mapTikTokLeadToSchema(leadData);
          const validation = validateMappedLead(mappedLead);

          if (!validation.valid) {
            console.warn(`TikTok lead ${leadId} missing fields:`, validation.missing);
          }

          try {
            const validatedLead = insertLeadSchema.parse(mappedLead);
            const { lead, isNew } = await storage.createOrUpdateLead(validatedLead);
            console.log(`TikTok lead ${isNew ? "created" : "updated"}: ${lead.id}`);
          } catch (error) {
            console.error(`Failed to save TikTok lead ${leadId}:`, error);
          }
        }

        res.status(200).json({ success: true });
      } catch (error) {
        console.error("Error processing TikTok webhook:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // ============================================
  // LINKEDIN LEAD GEN FORMS WEBHOOK (if enabled)
  // ============================================

  /**
   * POST /api/webhooks/linkedin - Receive lead events from LinkedIn
   * Note: LinkedIn webhooks require approval and are not commonly used.
   * Most integrations use polling instead (see oauth-routes.ts)
   */
  app.post(
    "/api/webhooks/linkedin",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      try {
        const signature = req.headers["x-linkedin-signature"] as string;
        const rawBody = req.body.toString();

        // Verify signature (if LinkedIn provides one)
        if (signature && !verifyLinkedInSignature(rawBody, signature, LINKEDIN_CLIENT_SECRET)) {
          console.error("LinkedIn webhook signature verification failed");
          return res.status(401).json({ error: "Invalid signature" });
        }

        const body = JSON.parse(rawBody);

        // LinkedIn webhook notifications typically just tell you a lead exists
        // You still need to fetch the actual lead data via API
        if (body.eventType === "LEAD_FORM_RESPONSE") {
          const formResponseId = body.formResponseId;
          console.log(`Received LinkedIn lead notification: ${formResponseId}`);

          // In production, fetch the lead data:
          // GET https://api.linkedin.com/v2/leadFormResponses/{formResponseId}
          // Then map and save it

          res.status(200).json({ success: true });
        } else {
          res.status(200).json({ success: true, message: "Event type not handled" });
        }
      } catch (error) {
        console.error("Error processing LinkedIn webhook:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // ============================================
  // WEBHOOK STATUS/HEALTH CHECK
  // ============================================

  /**
   * GET /api/webhooks/status - Check webhook configuration status
   */
  app.get("/api/webhooks/status", (req: Request, res: Response) => {
    const status = {
      meta: {
        configured: !!META_APP_SECRET && !!META_VERIFY_TOKEN,
        verifyToken: META_VERIFY_TOKEN ? "Set" : "Not set",
        appSecret: META_APP_SECRET ? "Set" : "Not set",
      },
      tiktok: {
        configured: !!TIKTOK_APP_SECRET,
        appSecret: TIKTOK_APP_SECRET ? "Set" : "Not set",
      },
      linkedin: {
        configured: !!LINKEDIN_CLIENT_SECRET,
        clientSecret: LINKEDIN_CLIENT_SECRET ? "Set" : "Not set",
      },
    };

    res.json(status);
  });
}
