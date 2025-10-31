import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLeadSchema, manualEntrySchema } from "@shared/schema";
import multer from "multer";
import { z } from "zod";
import { registerWebhookRoutes } from "./integrations/webhook-routes";
import { registerOAuthRoutes } from "./integrations/oauth-routes";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF, JPEG, and PNG are allowed."));
    }
  },
});

/**
 * Register webhook routes that need raw body access
 * Must be called BEFORE express.json() middleware
 */
export function registerWebhookRoutesEarly(app: Express) {
  registerWebhookRoutes(app);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Register OAuth routes for connecting ad accounts
  registerOAuthRoutes(app);

  // Upload bill and extract data (simulated)
  app.post("/api/upload-bill", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Simulate bill data extraction
      // In production, you would use OCR/AI to extract actual data
      const simulatedMonthlyBill = Math.floor(Math.random() * (300 - 100) + 150);
      const simulatedCreditScore = Math.floor(Math.random() * (800 - 650) + 700);

      res.json({
        monthlyBill: simulatedMonthlyBill,
        creditScore: simulatedCreditScore,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to process bill" });
    }
  });

  // Calculate qualification based on criteria
  app.post("/api/calculate-qualification", async (req, res) => {
    try {
      const data = manualEntrySchema.parse(req.body);
      
      const qualifies = data.creditScore >= 650 && data.monthlyBill >= 150;
      
      const message = qualifies
        ? "You qualify for our zero upfront cost solar program! Complete your application to get started."
        : data.creditScore < 650
        ? "Your credit score doesn't meet our current qualification criteria. We have alternative financing options available."
        : "Your monthly electricity bill doesn't meet the minimum requirement. Contact us to explore other solar solutions.";

      res.json({
        qualifies,
        monthlyBill: data.monthlyBill,
        creditScore: data.creditScore,
        message,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to calculate qualification" });
    }
  });

  // Create a new lead
  app.post("/api/leads", async (req, res) => {
    try {
      const validatedData = insertLeadSchema.parse(req.body);
      const lead = await storage.createLead(validatedData);
      res.status(201).json(lead);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  // Get all leads for admin dashboard
  app.get("/api/leads", async (req, res) => {
    try {
      const leads = await storage.getAllLeads();
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
