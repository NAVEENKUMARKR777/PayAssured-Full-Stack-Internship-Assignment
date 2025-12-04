export const API_BASE_URL = "http://localhost:8000";

export type Client = {
  id: number;
  client_name: string;
  company_name: string;
  city: string;
  contact_person: string;
  phone: string;
  email: string;
};

export type CaseStatus = "New" | "In Follow-up" | "Partially Paid" | "Closed";

export type Case = {
  id: number;
  client_id: number;
  client_name: string;
  invoice_number: string;
  invoice_amount: string;
  invoice_date: string;
  due_date: string;
  status: CaseStatus;
  last_follow_up_notes?: string | null;
};

export type CaseCreatePayload = {
  client_id: number;
  invoice_number: string;
  invoice_amount: number;
  invoice_date: string;
  due_date: string;
  status: CaseStatus;
  last_follow_up_notes?: string;
};

export type CaseUpdatePayload = {
  status?: CaseStatus;
  last_follow_up_notes?: string;
};

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const data = await res.json();
      if (data?.detail) {
        message = Array.isArray(data.detail)
          ? data.detail.map((d: any) => d.msg || d).join(", ")
          : data.detail;
      }
    } catch {
      // ignore parse error
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function fetchClients(): Promise<Client[]> {
  const res = await fetch(`${API_BASE_URL}/clients`);
  return handleResponse<Client[]>(res);
}

export async function fetchCases(params?: {
  status?: string;
  sort_due_date?: "asc" | "desc";
}): Promise<Case[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.sort_due_date) query.set("sort_due_date", params.sort_due_date);
  const url =
    query.toString().length > 0
      ? `${API_BASE_URL}/cases?${query.toString()}`
      : `${API_BASE_URL}/cases`;
  const res = await fetch(url);
  return handleResponse<Case[]>(res);
}

export async function fetchCaseById(id: string | number): Promise<Case> {
  const res = await fetch(`${API_BASE_URL}/cases/${id}`);
  return handleResponse<Case>(res);
}

export async function createCase(payload: CaseCreatePayload): Promise<Case> {
  const res = await fetch(`${API_BASE_URL}/cases`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Case>(res);
}

export async function updateCase(
  id: number,
  payload: CaseUpdatePayload
): Promise<Case> {
  const res = await fetch(`${API_BASE_URL}/cases/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<Case>(res);
}


