export type LeadPayload = {
  services: string[];
  businessType: string;
  companyName: string;
  city: string;
  preferredAgency?: string;
  employees: string;
  details: string;
  name: string;
  email: string;
  phone: string;
  submittedAt: string;
};

/**
 * Local-only lead adapter. Swap this function for a server action or API call
 * in a production integration without changing the wizard UI.
 */
export async function submitLead(data: LeadPayload): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem("bokforingsmatchen-leads");
      const parsed: unknown = stored ? JSON.parse(stored) : [];
      const existing = Array.isArray(parsed) ? parsed as LeadPayload[] : [];
      window.localStorage.setItem("bokforingsmatchen-leads", JSON.stringify([...existing, data]));
    } catch (error) {
      // A demo submission should still complete if storage is unavailable.
      console.warn("[Bokföringsmatchen demo] could not persist local lead", error);
    }
  }
  // Intentional development signal; no remote data transfer occurs.
  console.info("[Bokföringsmatchen demo] local lead submitted", data);
}
