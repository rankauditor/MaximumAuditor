import { db } from "./db";
import { calls, settings, jobs, type Call, type InsertCall } from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  createCall(call: InsertCall): Promise<Call>;
  getCall(id: number): Promise<Call | undefined>;
  getCalls(): Promise<Call[]>;
  updateCallStatus(id: number, status: string, duration?: string): Promise<Call>;
  updateCallTranscript(id: number, transcript: string): Promise<Call>;
  updateCallAudit(id: number, auditResult: any, customerIntent?: any): Promise<Call>;
  getSettings(): Promise<any>;
  updateSettings(criteria: any, rules: any): Promise<any>;
  
  // Job Queue Methods
  createJob(callId: number): Promise<any>;
  getNextJob(): Promise<any>;
  updateJobStatus(id: number, status: string): Promise<any>;
  getJobs(): Promise<any[]>;
}

export class DatabaseStorage implements IStorage {
  async createCall(insertCall: InsertCall): Promise<Call> {
    const [call] = await db.insert(calls).values(insertCall).returning();
    return call;
  }

  async getCall(id: number): Promise<Call | undefined> {
    const [call] = await db.select().from(calls).where(eq(calls.id, id));
    return call;
  }

  async getCalls(): Promise<Call[]> {
    return db.select().from(calls).orderBy(desc(calls.createdAt));
  }

  async updateCallStatus(id: number, status: string, duration?: string): Promise<Call> {
    const values: any = { status };
    if (duration) values.duration = duration;
    
    const [updated] = await db
      .update(calls)
      .set(values)
      .where(eq(calls.id, id))
      .returning();
    return updated;
  }

  async updateCallTranscript(id: number, transcript: string): Promise<Call> {
    const [updated] = await db
      .update(calls)
      .set({ transcript })
      .where(eq(calls.id, id))
      .returning();
    return updated;
  }

  async updateCallAudit(id: number, auditResult: any, customerIntent?: any): Promise<Call> {
    const updateValues: any = { auditResult, status: "completed" };
    if (customerIntent) {
      updateValues.customerIntent = customerIntent;
    }
    
    const [updated] = await db
      .update(calls)
      .set(updateValues)
      .where(eq(calls.id, id))
      .returning();
    return updated;
  }

  async createJob(callId: number): Promise<any> {
    const [job] = await db.insert(jobs).values({ callId, status: "pending" }).returning();
    return job;
  }

  async getNextJob(): Promise<any> {
    const [job] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.status, "pending"))
      .orderBy(jobs.createdAt)
      .limit(1);
    return job;
  }

  async updateJobStatus(id: number, status: string): Promise<any> {
    const [updated] = await db
      .update(jobs)
      .set({ status })
      .where(eq(jobs.id, id))
      .returning();
    return updated;
  }

  async getJobs(): Promise<any[]> {
    return db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }

  async getSettings(): Promise<any> {
    const [s] = await db.select().from(settings).limit(1);
    if (!s) {
      // Default settings: Lead Gen Agent Quality Parameters
      const defaultCriteria = [
        {
          category: "Call Introduction & Purpose",
          questions: [
            {
              id: "intro_self",
              text: "Did the agent introduce himself/herself and Fast Ranking?",
              weight: 5,
              mandatory: true,
              description: "Agent must clearly state their name and represent Fast Ranking at the beginning of the call."
            },
            {
              id: "call_purpose",
              text: "Did the agent explain the purpose of the call?",
              weight: 5,
              mandatory: true,
              description: "Agent must clearly explain why the call is being made."
            }
          ]
        },
        {
          category: "Authority & Verification",
          questions: [
            {
              id: "confirm_authority",
              text: "Did the agent confirm the decision making authority?",
              weight: 4,
              mandatory: true,
              description: "Agent must confirm whether the recipient has authority to make or influence decisions."
            },
            {
              id: "confirm_business",
              text: "Did the agent confirm business name (phonetically if required)?",
              weight: 3,
              mandatory: false,
              description: "Agent should verify the business name and spell it if needed."
            },
            {
              id: "confirm_website",
              text: "Did the agent confirm the website (phonetically if required)?",
              weight: 3,
              mandatory: false,
              description: "Agent should confirm the correct website URL and clarify spelling if needed."
            },
            {
              id: "confirm_rpc_name",
              text: "Did the agent confirm full name of the RPC (phonetically if required)?",
              weight: 3,
              mandatory: false,
              description: "Agent should confirm the full name of the right person to contact."
            }
          ]
        },
        {
          category: "Contact Information",
          questions: [
            {
              id: "attempt_alternate_contact",
              text: "Did the agent attempt for mobile number or alternate contact number?",
              weight: 4,
              mandatory: true,
              description: "Agent must attempt to collect an alternate or mobile contact number."
            },
            {
              id: "confirm_email",
              text: "Did the agent confirm email ID (phonetically if required)?",
              weight: 4,
              mandatory: true,
              description: "Agent must confirm and spell out the email ID correctly."
            }
          ]
        },
        {
          category: "Meeting Pitch & Scheduling",
          questions: [
            {
              id: "explain_meeting",
              text: "Did the agent explain about virtual meeting with experts?",
              weight: 5,
              mandatory: true,
              description: "Agent must explain the purpose and value of the virtual expert meeting."
            },
            {
              id: "confirm_meeting_day",
              text: "Did the agent confirm the day and full date of the meeting?",
              weight: 4,
              mandatory: true,
              description: "Agent must clearly confirm the meeting date."
            },
            {
              id: "confirm_meeting_time",
              text: "Did the agent confirm time of the meeting?",
              weight: 4,
              mandatory: true,
              description: "Agent must clearly confirm the meeting time."
            },
            {
              id: "meeting_consent",
              text: "Did the agent take a clear consent from RPC to book the meeting?",
              weight: 5,
              mandatory: true,
              description: "Agent must receive explicit verbal consent before booking the meeting."
            }
          ]
        },
        {
          category: "Call Handling & Communication Quality",
          questions: [
            {
              id: "respond_questions",
              text: "Did the agent respond to customer questions appropriately?",
              weight: 4,
              mandatory: false,
              description: "Agent should respond clearly and relevantly to customer queries."
            },
            {
              id: "understand_customer",
              text: "Was the agent able to understand customer properly?",
              weight: 3,
              mandatory: false,
              description: "Agent should demonstrate understanding of customer responses."
            },
            {
              id: "customer_understand_agent",
              text: "Was the customer able to understand agent properly?",
              weight: 3,
              mandatory: false,
              description: "Agent’s communication should be clear and understandable."
            }
          ]
        },
        {
          category: "Compliance & Closure",
          questions: [
            {
              id: "no_commitments",
              text: "Did the agent refrain from promising or committing any quote or result on the call?",
              weight: 5,
              mandatory: true,
              description: "Agent must not promise results, pricing, or guarantees."
            },
            {
              id: "proper_close",
              text: "Did the agent close the call properly?",
              weight: 4,
              mandatory: true,
              description: "Agent must close the call professionally and politely."
            }
          ]
        }
      ];
      const defaultRules = {
        pass_threshold: 80,
        fail_on_mandatory: true,
        allow_partial: true
      };
      const [newSettings] = await db.insert(settings).values({
        qualityCriteria: defaultCriteria,
        scoringRules: defaultRules
      }).returning();
      return newSettings;
    }
    return s;
  }

  async updateSettings(criteria: any, rules: any): Promise<any> {
    const existing = await this.getSettings();
    const [updated] = await db
      .update(settings)
      .set({ qualityCriteria: criteria, scoringRules: rules, updatedAt: new Date() })
      .where(eq(settings.id, existing.id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
