export type StudentTaskStatus = "open" | "done";

export interface StudentTask {
  id: string;
  userId: string;
  title: string;
  notes: string | null;
  dueAt: string | null;
  status: StudentTaskStatus;
  repeatDaily: boolean;
  rawText: string | null;
  sourceApp: string;
  createdAt: string;
  updatedAt: string;
}
