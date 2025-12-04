import { useEffect, useState } from "react";
import { Case, CaseStatus, fetchCases } from "../api";
import { Link } from "react-router-dom";

const STATUS_OPTIONS: CaseStatus[] = [
  "New",
  "In Follow-up",
  "Partially Paid",
  "Closed",
];

export function CaseListPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [sortDueDate, setSortDueDate] = useState<"asc" | "desc" | "">("asc");

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchCases({
      status: statusFilter || undefined,
      sort_due_date: sortDueDate || undefined,
    })
      .then(setCases)
      .catch((err) => setError(err.message || "Failed to load cases"))
      .finally(() => setLoading(false));
  }, [statusFilter, sortDueDate]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h1>Invoice Recovery Cases</h1>
          <p className="muted">
            Track overdue invoices, follow-ups, and recovery status.
          </p>
        </div>
        <div className="header-actions">
          <label className="field">
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Due Date</span>
            <select
              value={sortDueDate}
              onChange={(e) =>
                setSortDueDate(e.target.value as "asc" | "desc" | "")
              }
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </label>
        </div>
      </div>
      {loading && <div className="info-banner">Loading cases…</div>}
      {error && <div className="error-banner">{error}</div>}
      {!loading && !error && cases.length === 0 && (
        <div className="empty-state">
          <p>No cases found. Start by creating a new case.</p>
          <Link to="/cases/new" className="btn-primary">
            + Create Case
          </Link>
        </div>
      )}
      {cases.length > 0 && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Invoice #</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id}>
                  <td>{c.client_name}</td>
                  <td>{c.invoice_number}</td>
                  <td>₹ {Number(c.invoice_amount).toLocaleString("en-IN")}</td>
                  <td>
                    {new Date(c.due_date).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td>
                    <span className={`status-pill status-${c.status}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <Link to={`/cases/${c.id}`} className="btn-link">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


