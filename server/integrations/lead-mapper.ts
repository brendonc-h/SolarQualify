import type { InsertLead } from "@shared/schema";

interface MetaLeadData {
  field_data: Array<{
    name: string;
    values: string[];
  }>;
}

interface TikTokLeadData {
  field_list: Array<{
    field_name: string;
    field_value: string;
  }>;
}

interface LinkedInLeadData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  answers?: Array<{
    questionId: string;
    answerDetails: {
      textQuestionAnswer?: { answer: string };
    };
  }>;
}

/**
 * Map Meta/Facebook Lead Ad field data to InsertLead schema
 */
export function mapMetaLeadToSchema(leadData: MetaLeadData): Partial<InsertLead> {
  const fieldMap = new Map<string, string>();
  
  leadData.field_data.forEach((field) => {
    fieldMap.set(field.name.toLowerCase(), field.values[0] || "");
  });

  // Extract standard fields
  const fullName = fieldMap.get("full_name") || 
    `${fieldMap.get("first_name") || ""} ${fieldMap.get("last_name") || ""}`.trim();
  const email = fieldMap.get("email") || "";
  const phone = fieldMap.get("phone_number") || fieldMap.get("phone") || "";
  
  // Extract custom fields (these should match your Lead Ad form question names)
  const address = fieldMap.get("street_address") || fieldMap.get("address") || "";
  const city = fieldMap.get("city") || "";
  const zipCode = fieldMap.get("zip_code") || fieldMap.get("zip") || fieldMap.get("postal_code") || "";
  
  const monthlyBill = parseInt(fieldMap.get("monthly_bill") || fieldMap.get("monthly_electricity_bill") || "0");
  const creditScore = parseInt(fieldMap.get("credit_score") || "0");
  
  const roofType = fieldMap.get("roof_type") || undefined;
  const shading = fieldMap.get("shading") || fieldMap.get("roof_shading") || undefined;

  // Calculate qualification
  const qualifies = creditScore >= 650 && monthlyBill >= 150 ? "yes" : "no";

  return {
    fullName,
    email,
    phone,
    address,
    city,
    zipCode,
    monthlyBill: monthlyBill || 0,
    creditScore: creditScore || 0,
    qualifies,
    entryMethod: "facebook",
    roofType,
    shading,
    billFileName: undefined,
  };
}

/**
 * Map TikTok Lead Generation field data to InsertLead schema
 */
export function mapTikTokLeadToSchema(leadData: TikTokLeadData): Partial<InsertLead> {
  const fieldMap = new Map<string, string>();
  
  leadData.field_list.forEach((field) => {
    fieldMap.set(field.field_name.toLowerCase(), field.field_value || "");
  });

  const fullName = fieldMap.get("full_name") || 
    `${fieldMap.get("first_name") || ""} ${fieldMap.get("last_name") || ""}`.trim();
  const email = fieldMap.get("email") || "";
  const phone = fieldMap.get("phone_number") || fieldMap.get("phone") || "";
  
  const address = fieldMap.get("address") || fieldMap.get("street_address") || "";
  const city = fieldMap.get("city") || "";
  const zipCode = fieldMap.get("zip_code") || fieldMap.get("postal_code") || "";
  
  const monthlyBill = parseInt(fieldMap.get("monthly_bill") || fieldMap.get("monthly_electricity_bill") || "0");
  const creditScore = parseInt(fieldMap.get("credit_score") || "0");
  
  const roofType = fieldMap.get("roof_type") || undefined;
  const shading = fieldMap.get("shading") || fieldMap.get("roof_shading") || undefined;

  const qualifies = creditScore >= 650 && monthlyBill >= 150 ? "yes" : "no";

  return {
    fullName,
    email,
    phone,
    address,
    city,
    zipCode,
    monthlyBill: monthlyBill || 0,
    creditScore: creditScore || 0,
    qualifies,
    entryMethod: "tiktok",
    roofType,
    shading,
    billFileName: undefined,
  };
}

/**
 * Map LinkedIn Lead Gen Form data to InsertLead schema
 */
export function mapLinkedInLeadToSchema(leadData: LinkedInLeadData): Partial<InsertLead> {
  const fullName = `${leadData.firstName || ""} ${leadData.lastName || ""}`.trim();
  const email = leadData.email || "";
  const phone = leadData.phoneNumber || "";
  
  // For custom questions, you'll need to map by questionId
  // This is a simplified version - you'd need to know your form's question IDs
  const answerMap = new Map<string, string>();
  leadData.answers?.forEach((answer) => {
    const value = answer.answerDetails.textQuestionAnswer?.answer || "";
    answerMap.set(answer.questionId, value);
  });

  // Map custom question IDs to fields (replace with your actual question IDs)
  const address = answerMap.get("address_question_id") || "";
  const city = answerMap.get("city_question_id") || "";
  const zipCode = answerMap.get("zip_question_id") || "";
  const monthlyBill = parseInt(answerMap.get("monthly_bill_question_id") || "0");
  const creditScore = parseInt(answerMap.get("credit_score_question_id") || "0");
  const roofType = answerMap.get("roof_type_question_id") || undefined;
  const shading = answerMap.get("shading_question_id") || undefined;

  const qualifies = creditScore >= 650 && monthlyBill >= 150 ? "yes" : "no";

  return {
    fullName,
    email,
    phone,
    address,
    city,
    zipCode,
    monthlyBill: monthlyBill || 0,
    creditScore: creditScore || 0,
    qualifies,
    entryMethod: "linkedin",
    roofType,
    shading,
    billFileName: undefined,
  };
}

/**
 * Validate that mapped lead has minimum required fields
 */
export function validateMappedLead(lead: Partial<InsertLead>): { valid: boolean; missing: string[] } {
  const required = ["fullName", "email", "phone", "address", "city", "zipCode"];
  const missing: string[] = [];

  for (const field of required) {
    if (!lead[field as keyof InsertLead] || lead[field as keyof InsertLead] === "") {
      missing.push(field);
    }
  }

  return {
    valid: missing.length === 0,
    missing,
  };
}
