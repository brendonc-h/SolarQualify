import { type Lead, type InsertLead } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createLead(lead: InsertLead): Promise<Lead>;
  getAllLeads(): Promise<Lead[]>;
  getLeadById(id: string): Promise<Lead | undefined>;
  findLeadByEmail(email: string): Promise<Lead | undefined>;
  findLeadByPhone(phone: string): Promise<Lead | undefined>;
  createOrUpdateLead(lead: InsertLead): Promise<{ lead: Lead; isNew: boolean }>;
}

export class MemStorage implements IStorage {
  private leads: Map<string, Lead>;

  constructor() {
    this.leads = new Map();
  }

  async createLead(insertLead: InsertLead): Promise<Lead> {
    const id = randomUUID();
    const lead: Lead = { 
      ...insertLead,
      billFileName: insertLead.billFileName ?? null,
      roofType: insertLead.roofType ?? null,
      shading: insertLead.shading ?? null,
      id,
      createdAt: new Date(),
    };
    this.leads.set(id, lead);
    return lead;
  }

  async getAllLeads(): Promise<Lead[]> {
    return Array.from(this.leads.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getLeadById(id: string): Promise<Lead | undefined> {
    return this.leads.get(id);
  }

  async findLeadByEmail(email: string): Promise<Lead | undefined> {
    return Array.from(this.leads.values()).find(
      (lead) => lead.email.toLowerCase() === email.toLowerCase()
    );
  }

  async findLeadByPhone(phone: string): Promise<Lead | undefined> {
    // Normalize phone numbers by removing non-digits
    const normalizedPhone = phone.replace(/\D/g, "");
    return Array.from(this.leads.values()).find(
      (lead) => lead.phone.replace(/\D/g, "") === normalizedPhone
    );
  }

  async createOrUpdateLead(insertLead: InsertLead): Promise<{ lead: Lead; isNew: boolean }> {
    // Check for existing lead by email first, then phone
    let existingLead = await this.findLeadByEmail(insertLead.email);
    
    if (!existingLead && insertLead.phone) {
      existingLead = await this.findLeadByPhone(insertLead.phone);
    }

    if (existingLead) {
      // Update existing lead with new data
      const updatedLead: Lead = {
        ...existingLead,
        ...insertLead,
        billFileName: insertLead.billFileName ?? existingLead.billFileName,
        roofType: insertLead.roofType ?? existingLead.roofType,
        shading: insertLead.shading ?? existingLead.shading,
        id: existingLead.id,
        createdAt: existingLead.createdAt,
      };
      this.leads.set(existingLead.id, updatedLead);
      return { lead: updatedLead, isNew: false };
    }

    // Create new lead
    const newLead = await this.createLead(insertLead);
    return { lead: newLead, isNew: true };
  }
}

export const storage = new MemStorage();
