import { useEffect, useState, FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Case, CaseStatus, CaseUpdatePayload, fetchCaseById, updateCase } from "../api";

const STATUS_OPTIONS: CaseStatus[] = [
  "New",
  "In Follow-up",
  "Partially Paid",
  "Closed",
];

export function CaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<Case | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<CaseStatus>("New");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    fetchCaseById(id)
      .then((data) => {
        setCaseData(data);
        setStatus(data.status);
        setNotes(data.last_follow_up_notes || "");
      })
      .catch((err) => setError(err.message || "Failed to load case"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!caseData) return;
    setSaving(true);
    setError(null);
    try {
      const payload: CaseUpdatePayload = {
        status,
        last_follow_up_notes: notes,
      };
      const updated = await updateCase(caseData.id, payload);
      setCaseData(updated);
      setStatus(updated.status);
      setNotes(updated.last_follow_up_notes || "");
    } catch (err: any) {
      setError(err.message || "Failed to update case");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card"><div className="info-banner">Loading case…</div></div>;
  }

  if (error) {
    return <div className="card"><div className="error-banner">{error}</div></div>;
  }

  if (!caseData) {
    return <div className="card"><div className="empty-state">Case not found.</div></div>;
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h1>Case #{caseData.id}</h1>
          <p className="muted">
            {caseData.client_name} — Invoice {caseData.invoice_number}
          </p>
        </div>
        <div>
          <span className={`status-pill status-${caseData.status}`}>
            {caseData.status}
          </span>
        </div>
      </div>
      <div className="details-grid">
        <div>
          <h2>Invoice Details</h2>
          <dl className="details-list">
            <div>
              <dt>Client</dt>
              <dd>{caseData.client_name}</dd>
            </div>
            <div>
              <dt>Invoice Number</dt>
              <dd>{caseData.invoice_number}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>₹ {Number(caseData.invoice_amount).toLocaleString("en-IN")}</dd>
            </div>
            <div>
              <dt>Invoice Date</dt>
              <dd>{new Date(caseData.invoice_date).toLocaleDateString("en-IN")}</dd>
            </div>
            <div>
              <dt>Due Date</dt>
              <dd>{new Date(caseData.due_date).toLocaleDateString("en-IN")}</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2>Recovery Progress</h2>
          {error && <div className="error-banner">{error}</div>}
          <form className="form-vertical" onSubmit={handleSubmit}>
            <label className="field">
              <span>Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CaseStatus)}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Last Follow-up Notes</span>
              <textarea
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save Updates"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}


