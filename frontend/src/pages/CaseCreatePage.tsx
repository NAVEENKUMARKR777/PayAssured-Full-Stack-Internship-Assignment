import { FormEvent, useEffect, useState } from "react";
import { CaseCreatePayload, CaseStatus, Client, createCase, fetchClients } from "../api";
import { useNavigate } from "react-router-dom";

const STATUS_OPTIONS: CaseStatus[] = [
  "New",
  "In Follow-up",
  "Partially Paid",
  "Closed",
];

export function CaseCreatePage() {
  const navigate = useNavigate();
  const [clients, setClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<CaseCreatePayload>({
    client_id: 0,
    invoice_number: "",
    invoice_amount: 0,
    invoice_date: "",
    due_date: "",
    status: "New",
    last_follow_up_notes: "",
  });

  useEffect(() => {
    setLoadingClients(true);
    fetchClients()
      .then((data) => setClients(data))
      .catch((err) => setError(err.message || "Failed to load clients"))
      .finally(() => setLoadingClients(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.client_id) {
      setError("Please select a client");
      return;
    }
    if (!form.invoice_number || !form.invoice_amount || !form.invoice_date || !form.due_date) {
      setError("Please fill in all required fields");
      return;
    }
    try {
      setSubmitLoading(true);
      const payload: CaseCreatePayload = {
        ...form,
        invoice_amount: Number(form.invoice_amount),
      };
      const created = await createCase(payload);
      navigate(`/cases/${created.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create case");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h1>Create New Case</h1>
          <p className="muted">
            Link an unpaid invoice to a client and start tracking recovery.
          </p>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      <form className="form-grid" onSubmit={handleSubmit}>
        <label className="field">
          <span>Client</span>
          <select
            value={form.client_id || ""}
            onChange={(e) =>
              setForm((f) => ({ ...f, client_id: Number(e.target.value) }))
            }
            disabled={loadingClients}
          >
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.client_name} — {c.company_name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Invoice Number</span>
          <input
            type="text"
            value={form.invoice_number}
            onChange={(e) =>
              setForm((f) => ({ ...f, invoice_number: e.target.value }))
            }
            placeholder="INV-2025-001"
          />
        </label>
        <label className="field">
          <span>Invoice Amount (₹)</span>
          <input
            type="number"
            min={0}
            step="0.01"
            value={form.invoice_amount}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                invoice_amount: Number(e.target.value),
              }))
            }
          />
        </label>
        <label className="field">
          <span>Invoice Date</span>
          <input
            type="date"
            value={form.invoice_date}
            onChange={(e) =>
              setForm((f) => ({ ...f, invoice_date: e.target.value }))
            }
          />
        </label>
        <label className="field">
          <span>Due Date</span>
          <input
            type="date"
            value={form.due_date}
            onChange={(e) =>
              setForm((f) => ({ ...f, due_date: e.target.value }))
            }
          />
        </label>
        <label className="field">
          <span>Status</span>
          <select
            value={form.status}
            onChange={(e) =>
              setForm((f) => ({ ...f, status: e.target.value as CaseStatus }))
            }
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="field field-full">
          <span>Last Follow-up Notes</span>
          <textarea
            rows={4}
            value={form.last_follow_up_notes}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                last_follow_up_notes: e.target.value,
              }))
            }
            placeholder="Call summary, promised date, legal escalation, etc."
          />
        </label>
        <div className="form-actions">
          <button
            type="submit"
            className="btn-primary"
            disabled={submitLoading}
          >
            {submitLoading ? "Creating…" : "Create Case"}
          </button>
        </div>
      </form>
    </div>
  );
}


