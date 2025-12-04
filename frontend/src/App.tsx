import { Routes, Route, Link, Navigate } from "react-router-dom";
import { CaseListPage } from "./pages/CaseListPage";
import { CaseDetailPage } from "./pages/CaseDetailPage";
import { CaseCreatePage } from "./pages/CaseCreatePage";

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="logo">PayAssured Case Tracker</div>
        <nav className="nav-links">
          <Link to="/cases">Cases</Link>
          <Link to="/cases/new">Create Case</Link>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/cases" replace />} />
          <Route path="/cases" element={<CaseListPage />} />
          <Route path="/cases/new" element={<CaseCreatePage />} />
          <Route path="/cases/:id" element={<CaseDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;


