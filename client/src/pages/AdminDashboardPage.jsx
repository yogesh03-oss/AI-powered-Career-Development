import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  CircleUserRound,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Sparkles,
  Trash2,
  UsersRound,
} from "lucide-react";
import { Brand } from "../components/shared.jsx";
import { apiRequest } from "../lib/api.js";

const workflowStatuses = [
  ["submitted", "Submitted"],
  ["reviewed", "In review"],
  ["shortlisted", "Shortlisted"],
  ["interview_scheduled", "Interview scheduled"],
  ["placed", "Placed"],
  ["declined", "Closed"],
];

function AdminMetric({ icon: Icon, label, value, description }) {
  return (
    <article className="workspace-stat-card">
      <span className="workspace-stat-icon"><Icon size={17} /></span>
      <span className="workspace-stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </article>
  );
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deletingApplicationId, setDeletingApplicationId] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/api/admin/overview");
      setOverview(data);
    } catch (loadError) {
      if (loadError.status === 401) {
        navigate("/login", { replace: true });
      } else {
        setError(loadError.message);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function updateStatus(id, status) {
    setUpdatingId(id);
    setError("");
    try {
      await apiRequest(`/api/admin/applications/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadOverview();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setUpdatingId("");
    }
  }

  async function deleteApplication(application) {
    const confirmed = window.confirm(
      `Delete ${application.name}'s application for ${application.title || application.role}? The uploaded resume will also be deleted.`,
    );
    if (!confirmed) return;

    setDeletingApplicationId(application.id);
    setError("");
    try {
      await apiRequest(
        `/api/admin/applications/${encodeURIComponent(application.id)}`,
        { method: "DELETE" },
      );
      await loadOverview();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingApplicationId("");
    }
  }

  async function deleteStudent(student) {
    const confirmed = window.confirm(
      `Delete ${student.name}'s student account and profile? Resume analyses will be removed. Existing placement applications will remain in admin records but will no longer be linked to this student.`,
    );
    if (!confirmed) return;

    setDeletingId(student.id);
    setError("");
    try {
      await apiRequest(`/api/admin/students/${encodeURIComponent(student.id)}`, {
        method: "DELETE",
      });
      await loadOverview();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId("");
    }
  }

  async function logout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  if (loading && !overview) {
    return <div className="workspace-loading workspace-full-loading"><LoaderCircle /> Loading placement operations…</div>;
  }

  if (error && !overview) {
    return (
      <div className="admin-access-denied">
        <Brand />
        <span className="module-title-icon"><LayoutDashboard size={19} /></span>
        <h1>Admin access required.</h1>
        <p>{error}</p>
        <div><Link className="button button-primary" to="/login">Log in as admin <ArrowRight size={15} /></Link><Link className="button button-secondary" to="/">Return home</Link></div>
      </div>
    );
  }

  return (
    <div className="student-workspace">
      <header className="workspace-topbar">
        <Brand />
        <div className="workspace-user">
          <span className="workspace-avatar"><Building2 size={15} /></span>
          <span className="workspace-user-name">Placement operations</span>
          <button type="button" className="workspace-logout" onClick={loadOverview} aria-label="Refresh dashboard"><RefreshCw size={15} /><span>Refresh</span></button>
          <button type="button" className="workspace-logout" onClick={logout} aria-label="Sign out"><LogOut size={15} /><span>Sign out</span></button>
        </div>
      </header>
      <div className="workspace-layout admin-workspace-layout">
        <aside className="workspace-sidebar">
          <span className="workspace-sidebar-eyebrow">ADMINISTRATION</span>
          <div className="admin-sidebar-active"><LayoutDashboard size={16} /> Overview</div>
          <p className="admin-sidebar-copy">Review student registrations, placement activity, and the sample job catalogue.</p>
          <div className="workspace-sidebar-note"><Sparkles size={14} /><p>Only the first configured administrator can access this workspace.</p></div>
          <Link to="/dashboard" className="workspace-home-link">← Student workspace</Link>
        </aside>
        <main className="workspace-main">
          {error && <p className="form-error workspace-global-error" role="alert">{error}</p>}
          <div className="workspace-content">
            <div className="module-title">
              <span className="module-title-icon"><LayoutDashboard size={18} /></span>
              <div><span className="eyebrow">PLACEMENT OPERATIONS</span><h1>Good work starts with a clear view.</h1><p>Monitor students, opportunities, and each application’s next step.</p></div>
            </div>
            <div className="workspace-stats">
              <AdminMetric icon={UsersRound} label="Students" value={overview.counts.students} description="Registered student accounts" />
              <AdminMetric icon={BriefcaseBusiness} label="Applications" value={overview.counts.applications} description="Across all placement stages" />
              <AdminMetric icon={Building2} label="Active opportunities" value={overview.counts.activeJobs} description="Illustrative seeded listings" />
              <AdminMetric icon={CheckCircle2} label="Placed" value={overview.counts.placed} description="Marked as placed by admin" />
            </div>
            <section className="workspace-card admin-table-card">
              <div className="workspace-card-heading">
                <div><span className="eyebrow">CANDIDATE PIPELINE</span><h2>Recent applications</h2></div>
                <span className="resume-count">{overview.applications.length} records</span>
              </div>
              {overview.applications.length ? (
                <div className="admin-table-scroll">
                  <table className="admin-table">
                    <thead><tr><th>Student</th><th>Opportunity</th><th>Career direction</th><th>Placement status</th><th>Actions</th></tr></thead>
                    <tbody>{overview.applications.map((application) => (
                      <tr key={application.id}>
                        <td><strong>{application.name}</strong><small>{application.email}</small></td>
                        <td>{application.title || "General application"}<small>{application.company || "Not linked to a job listing"}</small></td>
                        <td>{application.role}</td>
                        <td>
                          <select
                            className={`admin-status-select status-${application.status}`}
                            value={application.status}
                            disabled={updatingId === application.id || deletingApplicationId === application.id}
                            onChange={(event) => updateStatus(application.id, event.target.value)}
                            aria-label={`Update placement status for ${application.name}`}
                          >
                            {workflowStatuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="admin-delete-button"
                            aria-label={`Delete application from ${application.name}`}
                            disabled={deletingApplicationId === application.id || updatingId === application.id}
                            onClick={() => deleteApplication(application)}
                          >
                            <Trash2 size={13} />
                            <span>{deletingApplicationId === application.id ? "Deleting…" : "Delete"}</span>
                          </button>
                        </td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : (
                <div className="admin-empty"><BriefcaseBusiness size={22} /><p>No applications yet. New submissions will appear here.</p></div>
              )}
            </section>
            <section className="workspace-card admin-students-card">
              <div className="workspace-card-heading"><div><span className="eyebrow">STUDENT REGISTRY</span><h2>Recently registered students</h2></div><CircleUserRound size={18} /></div>
              {overview.students.length ? (
                <div className="admin-student-list">{overview.students.map((student) => (
                  <div key={student.id} className="admin-student-row">
                    <span className="workspace-avatar">{student.name.charAt(0).toUpperCase()}</span>
                    <span><strong>{student.name}</strong><small>{student.email}</small></span>
                    <div className="admin-student-actions">
                      <time>{new Date(`${student.created_at}Z`).toLocaleDateString()}</time>
                      <button
                        type="button"
                        className="admin-delete-button"
                        aria-label={`Delete account for ${student.name}`}
                        disabled={deletingId === student.id}
                        onClick={() => deleteStudent(student)}
                      >
                        <Trash2 size={13} />
                        <span>{deletingId === student.id ? "Deleting…" : "Delete account"}</span>
                      </button>
                    </div>
                  </div>
                ))}</div>
              ) : <div className="admin-empty"><UsersRound size={22} /><p>New student accounts will appear here.</p></div>}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
