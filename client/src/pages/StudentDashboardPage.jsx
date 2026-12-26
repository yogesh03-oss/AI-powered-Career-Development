import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  CircleUserRound,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  MapPin,
  Network,
  Save,
  Sparkles,
  Target,
  UserRound,
  WandSparkles,
} from "lucide-react";
import { Brand } from "../components/shared.jsx";
import { apiRequest } from "../lib/api.js";

const modules = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "My profile", icon: CircleUserRound },
  { id: "resume", label: "Resume analysis", icon: FileText },
  { id: "agents", label: "AI career team", icon: Network },
  { id: "guidance", label: "Career guidance", icon: Compass },
  { id: "skills", label: "Skill gap", icon: Target },
  { id: "jobs", label: "Job matches", icon: BriefcaseBusiness },
  { id: "learning", label: "Learning path", icon: BookOpen },
  { id: "placements", label: "My placements", icon: BarChart3 },
];

const skillOptions = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express.js",
  "HTML",
  "CSS",
  "Git",
  "REST APIs",
  "SQL",
  "Python",
  "Data analysis",
  "Statistics",
  "Excel",
  "Tableau",
  "Figma",
  "UI/UX",
  "User research",
  "Wireframing",
  "Communication",
  "Product strategy",
  "Agile",
  "SEO",
  "Content marketing",
  "Analytics",
  "Copywriting",
  "Problem solving",
  "MongoDB",
  "AWS",
];

const careerOptions = [
  "Software engineering",
  "Product design",
  "Data analytics",
  "Product management",
  "Marketing",
];

const statusLabels = {
  submitted: "Submitted",
  reviewed: "In review",
  shortlisted: "Shortlisted",
  interview_scheduled: "Interview",
  placed: "Placed",
  declined: "Closed",
};

function DashboardTopbar({ student, onLogout }) {
  return (
    <header className="workspace-topbar">
      <Brand />
      <div className="workspace-user">
        <span className="workspace-avatar">
          {student?.name?.charAt(0)?.toUpperCase() || "S"}
        </span>
        <span className="workspace-user-name">{student?.name}</span>
        {student?.role === "admin" && (
          <Link to="/admin" className="workspace-admin-link">
            Admin
          </Link>
        )}
        <button
          className="workspace-logout"
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  );
}

function ModuleTitle({ eyebrow, title, subtitle, icon: Icon }) {
  return (
    <div className="module-title">
      <span className="module-title-icon">
        <Icon size={18} />
      </span>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="workspace-stat-card">
      <span className="workspace-stat-icon">
        <Icon size={17} />
      </span>
      <span className="workspace-stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function TagList({ items, emptyText }) {
  if (!items?.length) return <p className="empty-inline">{emptyText}</p>;
  return (
    <div className="workspace-tag-list">
      {items.map((item) => (
        <span key={item} className="workspace-tag">
          {item}
        </span>
      ))}
    </div>
  );
}

function OverviewModule({ overview, onSelect }) {
  const { profile, applicationCounts, totalApplications, latestResume } =
    overview;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="YOUR NEXT CHAPTER"
        title={`Welcome, ${profile.name.split(" ")[0]}.`}
        subtitle="A little more clarity for wherever you're headed next."
        icon={Sparkles}
      />
      <div className="workspace-stats">
        <StatCard
          icon={CircleUserRound}
          label="Profile complete"
          value={`${overview.profileCompletion}%`}
          detail="A stronger profile means better matches."
        />
        <StatCard
          icon={BriefcaseBusiness}
          label="Applications"
          value={totalApplications}
          detail={`${applicationCounts.interview_scheduled || 0} interviews scheduled`}
        />
        <StatCard
          icon={FileText}
          label="Resume review"
          value={latestResume ? `${latestResume.analysis.detectedSkills.length} skills` : "Ready"}
          detail={latestResume ? "Latest keyword analysis" : "Add your resume text to begin"}
        />
      </div>
      <section className="workspace-card overview-focus">
        <div className="overview-focus-copy">
          <span className="eyebrow">YOUR CURRENT DIRECTION</span>
          <h2>{profile.targetRole}</h2>
          <p>
            {profile.skills.length
              ? `${profile.skills.length} skills in your profile. Explore the next skills and opportunities that fit your goals.`
              : "Add your skills and interests to get more tailored career ideas."}
          </p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => onSelect("guidance")}
          >
            Explore your guidance <ArrowRight size={15} />
          </button>
        </div>
        <div className="overview-orbit">
          <span className="overview-orbit-ring" />
          <span className="overview-orbit-core">
            <WandSparkles size={23} />
          </span>
          <span className="overview-orbit-dot" />
        </div>
      </section>
      <div className="overview-shortcuts">
        <button type="button" onClick={() => onSelect("profile")}>
          <span><UserRound size={17} /></span>
          <strong>Complete your profile</strong>
          <small>Add your education, skills, and goals.</small>
          <ArrowRight size={15} />
        </button>
        <button type="button" onClick={() => onSelect("resume")}>
          <span><FileText size={17} /></span>
          <strong>Understand your strengths</strong>
          <small>Analyze resume keywords and next skills.</small>
          <ArrowRight size={15} />
        </button>
        <button type="button" onClick={() => onSelect("jobs")}>
          <span><BriefcaseBusiness size={17} /></span>
          <strong>See relevant opportunities</strong>
          <small>Explore sample roles matched to your profile.</small>
          <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
}

function ProfileModule({ profile, onSaved }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      ...profile,
      graduationYear: profile.graduationYear || "",
      skills: profile.skills.join(", "),
      interests: profile.interests.join(", "),
    });
  }, [profile]);

  if (!form) return <div className="workspace-loading"><LoaderCircle /> Loading profile…</div>;

  function change(event) {
    setSaved(false);
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const result = await apiRequest("/api/student/profile", {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
          interests: form.interests.split(",").map((interest) => interest.trim()).filter(Boolean),
        }),
      });
      onSaved(result.profile);
      setSaved(true);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="STUDENT PROFILE"
        title="Your story, in one place."
        subtitle="A few helpful details make your career suggestions more personal."
        icon={CircleUserRound}
      />
      <form className="workspace-card profile-form" onSubmit={submit}>
        <div className="dashboard-form-grid">
          <label className="dashboard-field">
            <span>Full name</span>
            <input name="name" value={form.name} onChange={change} required minLength={2} maxLength={100} />
          </label>
          <label className="dashboard-field">
            <span>Email address</span>
            <input value={form.email} readOnly aria-readonly="true" />
          </label>
          <label className="dashboard-field">
            <span>Phone</span>
            <input name="phone" value={form.phone} onChange={change} maxLength={30} placeholder="Optional" />
          </label>
          <label className="dashboard-field">
            <span>Education</span>
            <input name="education" value={form.education} onChange={change} maxLength={100} placeholder="e.g. Bachelor's degree" />
          </label>
          <label className="dashboard-field">
            <span>Major or field of study</span>
            <input name="major" value={form.major} onChange={change} maxLength={100} placeholder="e.g. Computer science" />
          </label>
          <label className="dashboard-field">
            <span>Graduation year</span>
            <input name="graduationYear" type="number" min="1950" max="2100" value={form.graduationYear} onChange={change} placeholder="2027" />
          </label>
          <label className="dashboard-field">
            <span>Location</span>
            <input name="location" value={form.location} onChange={change} maxLength={100} placeholder="City or region" />
          </label>
          <label className="dashboard-field">
            <span>Target career</span>
            <select name="targetRole" value={form.targetRole} onChange={change}>
              {careerOptions.map((role) => <option key={role}>{role}</option>)}
            </select>
          </label>
          <label className="dashboard-field dashboard-field-full">
            <span>Skills <small>· separate with commas</small></span>
            <textarea name="skills" rows="3" value={form.skills} onChange={change} placeholder="JavaScript, React, SQL…" />
            <small className="field-hint">Career matching currently recognizes: {skillOptions.join(", ")}.</small>
          </label>
          <label className="dashboard-field dashboard-field-full">
            <span>Career interests <small>· separate with commas</small></span>
            <textarea name="interests" rows="2" value={form.interests} onChange={change} placeholder="Building products, research, accessible design…" />
          </label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {saved && <p className="workspace-saved"><CheckCircle2 size={15} /> Profile saved.</p>}
        <button className="button button-primary" type="submit" disabled={saving}>
          <Save size={15} /> {saving ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}

function ResumeModule({ initialAnalysis, onAnalyzed }) {
  const [resumeText, setResumeText] = useState("");
  const [analysis, setAnalysis] = useState(initialAnalysis?.result || initialAnalysis?.analysis || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await apiRequest("/api/student/resume-analysis", {
        method: "POST",
        body: JSON.stringify({ resumeText }),
      });
      setAnalysis(result.analysis);
      onAnalyzed(result.analysis);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="RESUME ANALYSIS"
        title="Find the strengths in your story."
        subtitle="Paste resume text to identify recognized skills and explore career directions."
        icon={FileText}
      />
      <form className="workspace-card resume-form" onSubmit={analyze}>
        <label className="dashboard-field">
          <span>Resume text</span>
          <textarea
            rows="9"
            minLength="40"
            maxLength="20000"
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            required
            placeholder="Paste the text of your resume here. Include your skills, projects, education, and experience…"
          />
        </label>
        <p className="field-hint">
          Text is saved privately to your account to power recommendations. Maximum 20,000 characters.
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary" type="submit" disabled={loading}>
          <Sparkles size={15} /> {loading ? "Analyzing…" : "Analyze my resume"}
        </button>
      </form>
      {analysis && (
        <div className="resume-results">
          <section className="workspace-card">
            <div className="workspace-card-heading">
              <div><span className="eyebrow">A FIRST LOOK</span><h2>Your recognized strengths</h2></div>
              <span className="resume-count">{analysis.detectedSkills.length} skills</span>
            </div>
            <TagList items={analysis.strengths} emptyText="No supported skills recognized yet. Add familiar tools and methods to your profile." />
            <div className="analysis-suggestions">
              <strong>A few ways to make your resume clearer</strong>
              <ul>{analysis.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul>
            </div>
          </section>
          <section className="workspace-card">
            <div className="workspace-card-heading"><div><span className="eyebrow">CAREER DIRECTIONS</span><h2>Possibilities to explore</h2></div></div>
            <div className="analysis-role-list">
              {analysis.roleMatches.slice(0, 3).map((item) => (
                <div className="analysis-role" key={item.role}>
                  <span className="fit-score">{item.score}% fit</span>
                  <div><strong>{item.role}</strong><p>{item.summary}</p></div>
                  <TagList items={item.matchedSkills} emptyText="Keep building skills." />
                </div>
              ))}
            </div>
          </section>
          <p className="workspace-disclaimer">{analysis.method}</p>
        </div>
      )}
    </div>
  );
}

function GuidanceModule({ guidance, onSelect }) {
  if (!guidance) return <div className="workspace-loading"><LoaderCircle /> Loading recommendations…</div>;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="CAREER GUIDANCE"
        title="Explore directions that fit."
        subtitle={guidance.headline}
        icon={Compass}
      />
      <div className="guidance-grid">
        {guidance.recommendations.map((item, index) => (
          <article className="workspace-card guidance-card" key={item.role}>
            <div className="guidance-card-top">
              <span className="feature-icon"><Compass size={18} /></span>
              <span className="guidance-rank">0{index + 1}</span>
            </div>
            <h2>{item.role}</h2>
            <p>{item.summary}</p>
            <div className="guidance-fit"><span><i style={{ width: `${item.match}%` }} /></span><strong>{item.match}% match</strong></div>
            <small>Skills you have</small>
            <TagList items={item.matchedSkills} emptyText="Add skills to your profile or resume for a better match." />
            <button type="button" className="text-link dashboard-text-link" onClick={() => onSelect("skills", item.role)}>
              See your skill gap <ArrowRight size={14} />
            </button>
            {item.isCurrentGoal && <span className="current-goal-badge"><Check size={12} /> Your current goal</span>}
          </article>
        ))}
      </div>
      <p className="workspace-disclaimer">{guidance.method}</p>
    </div>
  );
}

function AgentTeamModule({ assessment, onSelect }) {
  if (!assessment) return <div className="workspace-loading"><LoaderCircle /> Coordinating your career assessment…</div>;
  const icons = [CircleUserRound, FileText, Compass, Target, BriefcaseBusiness, BookOpen];
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="AGENTIC CAREER TEAM"
        title="Different perspectives, working together."
        subtitle="Each career companion uses your saved profile and resume keywords to prepare a coordinated set of next steps."
        icon={Network}
      />
      <div className="agent-team-grid">
        {assessment.agents.map((agent, index) => {
          const Icon = icons[index];
          return (
            <article className="workspace-card agent-team-card" key={agent.name}>
              <span className="agent-icon"><Icon size={17} /></span>
              <div><h2>{agent.name}</h2><p>{agent.detail}</p></div>
              <span className={`agent-state ${agent.status === "ready" ? "agent-state-ready" : ""}`}>
                <i />{agent.status === "ready" ? "Ready" : "Needs input"}
              </span>
            </article>
          );
        })}
      </div>
      <section className="workspace-card assessment-summary">
        <div><span className="eyebrow">COORDINATED RECOMMENDATION</span><h2>{assessment.careerGuidance.recommendations[0]?.role}</h2><p>{assessment.careerGuidance.headline}</p></div>
        <div className="assessment-summary-stat"><strong>{assessment.skillGap.readiness}%</strong><small>SKILL OVERLAP</small></div>
        <button type="button" className="button button-primary" onClick={() => onSelect("skills", assessment.skillGap.role)}>Explore your skill gap <ArrowRight size={14} /></button>
      </section>
      <p className="workspace-disclaimer">{assessment.method}</p>
    </div>
  );
}

function SkillGapModule({ gap, onSelect }) {
  if (!gap) return <div className="workspace-loading"><LoaderCircle /> Loading skill assessment…</div>;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="SKILL GAP ANALYSIS"
        title={`A practical next step for ${gap.role}.`}
        subtitle="Compare recognized profile and resume skills with this role's skill framework."
        icon={Target}
      />
      <section className="workspace-card skill-gap-summary">
        <div className="readiness-ring" style={{ "--readiness": `${gap.readiness}%` }}>
          <span><strong>{gap.readiness}%</strong><small>SKILL OVERLAP</small></span>
        </div>
        <div><span className="eyebrow">YOUR TARGET ROLE</span><h2>{gap.role}</h2><p>{gap.summary}</p><p className="field-hint">This is a keyword overlap estimate, not a hiring or eligibility decision.</p></div>
        <label className="dashboard-field">
          <span>Explore another role</span>
          <select value={gap.role} onChange={(event) => onSelect("skills", event.target.value)}>
            {careerOptions.map((role) => <option key={role}>{role}</option>)}
          </select>
        </label>
      </section>
      <div className="skill-gap-columns">
        <section className="workspace-card">
          <div className="workspace-card-heading"><div><span className="eyebrow">ALREADY IN YOUR PROFILE</span><h2>Recognized skills</h2></div><span className="skills-counter">{gap.matchedSkills.length}</span></div>
          <TagList items={gap.matchedSkills} emptyText="No overlap yet. Add relevant skills in your profile." />
        </section>
        <section className="workspace-card">
          <div className="workspace-card-heading"><div><span className="eyebrow">POTENTIAL NEXT STEPS</span><h2>Skills to explore</h2></div><span className="skills-counter">{gap.missingSkills.length}</span></div>
          <TagList items={gap.missingSkills} emptyText="You cover this role's current skill framework." />
          <button type="button" className="text-link dashboard-text-link" onClick={() => onSelect("learning", gap.role)}>
            See a learning roadmap <ArrowRight size={14} />
          </button>
        </section>
      </div>
    </div>
  );
}

function JobsModule({ jobs, searchContext, onSelect }) {
  if (!jobs) return <div className="workspace-loading"><LoaderCircle /> Finding relevant opportunities…</div>;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="JOB RECOMMENDATIONS"
        title="Opportunities worth a closer look."
        subtitle="Use your target role, location, qualifications, and skills to search live opportunities. Careerly AI matches below are illustrative examples, not live vacancies."
        icon={BriefcaseBusiness}
      />
      {searchContext && (
        <section className="workspace-card job-search-panel">
          <div className="workspace-card-heading">
            <div><span className="eyebrow">PERSONALIZED PORTAL SEARCH</span><h2>Explore live opportunities</h2></div>
          </div>
          <div className="job-search-context">
            <div><span>Target role</span><strong>{searchContext.targetRole}</strong></div>
            <div><span>Preferred location</span><strong>{searchContext.location}</strong></div>
            <div><span>Qualification</span><strong>{searchContext.qualification}</strong></div>
            <div><span>Search skills</span><strong>{searchContext.skills.length ? searchContext.skills.join(", ") : "Add skills to your profile"}</strong></div>
          </div>
          <p className="job-search-note">Naukri opens live search results; review each employer's eligibility and application instructions there. Skill India Digital Hub opens its official portal for related skilling and career services.</p>
          <div className="job-portal-links">
            <a className="job-portal-link" href={searchContext.naukriUrl} target="_blank" rel="noreferrer">
              <span><strong>Naukri</strong><small>Search {searchContext.targetRole} roles near {searchContext.location}</small></span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
            <a className="job-portal-link" href="https://www.skillindiadigital.gov.in/" target="_blank" rel="noreferrer">
              <span><strong>IndiaSkills · Skill India Digital Hub</strong><small>Explore India's official skilling and career portal</small></span>
              <ExternalLink size={15} aria-hidden="true" />
            </a>
            <button className="job-portal-link" type="button" onClick={() => onSelect("guidance")}>
              <span><strong>Careerly AI</strong><small>Explore AI-ranked career directions from your profile</small></span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}
      <div className="job-samples-heading"><span className="eyebrow">CAREERLY AI · SAMPLE OPPORTUNITIES</span><span>Ranked by target role and skill overlap</span></div>
      <div className="jobs-grid">
        {jobs.map((job) => (
          <article className="workspace-card job-card" key={job.id}>
            <div className="job-card-top"><span className="company-monogram">{job.company.charAt(0)}</span><span className="fit-score">{job.fit}% fit</span></div>
            <span className="eyebrow">{job.company}</span>
            <h2>{job.title}</h2>
            <div className="job-meta"><span><MapPin size={13} />{job.location}</span><span><BriefcaseBusiness size={13} />{job.employmentType}</span></div>
            <p>{job.description}</p>
            <div className="job-eligibility">
              <strong>Profile eligibility estimate</strong>
              <span>{job.eligibility.matchedSkills} of {job.eligibility.requiredSkills} listed skills match.</span>
              <small>Qualification: {job.eligibility.qualification}. {job.eligibility.note}</small>
            </div>
            <TagList items={job.matchedSkills} emptyText="A chance to build toward this role." />
            <Link className="button button-primary" to={`/apply?role=${encodeURIComponent(job.role)}&jobId=${encodeURIComponent(job.id)}`}>
              Apply with resume <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}

function LearningModule({ learningPath }) {
  if (!learningPath) return <div className="workspace-loading"><LoaderCircle /> Building your learning path…</div>;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="PERSONALIZED LEARNING PATH"
        title="Learn what matters next."
        subtitle={`A practical roadmap toward ${learningPath.targetRole}, based on the skills in your profile.`}
        icon={BookOpen}
      />
      <section className="workspace-card learning-summary">
        <div><span className="eyebrow">CURRENT SKILL OVERLAP</span><strong>{learningPath.readiness}%</strong><small>for {learningPath.targetRole}</small></div>
        <div className="learning-progress"><span style={{ width: `${learningPath.readiness}%` }} /></div>
        <p>{learningPath.milestone}</p>
      </section>
      <div className="learning-roadmap">
        {learningPath.modules.length ? learningPath.modules.map((module, index) => (
          <article className="workspace-card learning-module-card" key={module.id}>
            <span className="learning-step-number">0{index + 1}</span>
            <span className="learning-module-icon"><GraduationCap size={18} /></span>
            <div><span className="eyebrow">{module.status === "next" ? "YOUR NEXT STEP" : "AFTER THAT"} · ABOUT {module.estimatedWeeks} WEEKS</span><h2>{module.title}</h2><p>{module.project}</p></div>
            {module.resource && (
              <div className="learning-resource">
                <span className="eyebrow">FREE YOUTUBE TUTORIAL</span>
                <a href={module.resource.url} target="_blank" rel="noreferrer">
                  {module.resource.title}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <small>
                  {module.resource.channel} · {module.resource.difficulty} · Video {module.resource.duration}
                </small>
              </div>
            )}
          </article>
        )) : <div className="workspace-card learning-empty"><CheckCircle2 size={21} /><p>You have recognized all core skills in this roadmap. Choose a portfolio project to keep growing.</p></div>}
      </div>
      <p className="workspace-disclaimer">Roadmap study times are estimates. Tutorials are curated free YouTube resources; check current availability and choose a pace that works for you.</p>
    </div>
  );
}

function PlacementsModule({ applications, onSelect }) {
  if (!applications) return <div className="workspace-loading"><LoaderCircle /> Loading your applications…</div>;
  return (
    <div className="workspace-content">
      <ModuleTitle
        eyebrow="PLACEMENT TRACKER"
        title="Every opportunity, in view."
        subtitle="Keep track of applications submitted through your student account."
        icon={BarChart3}
      />
      {applications.length ? (
        <div className="workspace-card placement-list">
          {applications.map((application) => (
            <article className="placement-list-row" key={application.id}>
              <span className="company-monogram">{(application.company || application.role).charAt(0)}</span>
              <div><strong>{application.title || application.role}</strong><small>{application.company || "Careerly opportunity"} · {application.location || "Application submitted"}</small></div>
              <span className={`application-status status-${application.status}`}>{statusLabels[application.status] || application.status}</span>
              <time>{new Date(`${application.createdAt}Z`).toLocaleDateString()}</time>
            </article>
          ))}
        </div>
      ) : (
        <div className="workspace-card placements-empty">
          <BriefcaseBusiness size={25} />
          <h2>Your first opportunity is waiting.</h2>
          <p>Explore role matches and submit an application to see your placement progress here.</p>
          <button type="button" className="button button-primary" onClick={() => onSelect("jobs")}>View job matches <ArrowRight size={15} /></button>
        </div>
      )}
    </div>
  );
}

export default function StudentDashboardPage() {
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [overview, setOverview] = useState(null);
  const [activeModule, setActiveModule] = useState("overview");
  const [moduleData, setModuleData] = useState(null);
  const [selectedRole, setSelectedRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [moduleLoading, setModuleLoading] = useState(false);
  const [error, setError] = useState("");
  const [moduleError, setModuleError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadAccount() {
      try {
        const result = await apiRequest("/api/auth/me");
        const dashboard = await apiRequest("/api/student/overview");
        if (!active) return;
        setStudent(result.student);
        setOverview(dashboard);
        setSelectedRole(dashboard.profile.targetRole);
      } catch (loadError) {
        if (!active) return;
        if (loadError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(loadError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAccount();
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => {
    if (!student) return;
    if (activeModule === "overview" || activeModule === "profile") {
      setModuleData(null);
      setModuleError("");
      setModuleLoading(false);
      return;
    }

    let active = true;
    const endpoints = {
      resume: "/api/student/resume-analysis",
      agents: "/api/student/assessment",
      guidance: "/api/student/guidance",
      skills: `/api/student/skill-gap?role=${encodeURIComponent(selectedRole || overview?.profile.targetRole || "")}`,
      jobs: "/api/student/jobs",
      learning: `/api/student/learning-path?role=${encodeURIComponent(selectedRole || overview?.profile.targetRole || "")}`,
      placements: "/api/student/applications",
    };
    const endpoint = endpoints[activeModule];
    if (!endpoint) return;

    async function loadModule() {
      setModuleData(null);
      setModuleLoading(true);
      setModuleError("");
      try {
        const result = await apiRequest(endpoint);
        if (active) setModuleData(result);
      } catch (loadError) {
        if (active && loadError.status === 401) {
          navigate("/login", { replace: true });
        } else if (active) {
          setModuleError(loadError.message);
        }
      } finally {
        if (active) setModuleLoading(false);
      }
    }
    loadModule();
    return () => { active = false; };
  }, [activeModule, navigate, overview?.profile.targetRole, reload, selectedRole, student]);

  async function logout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(logoutError.message);
    }
  }

  function selectModule(id, role) {
    if (role) setSelectedRole(role);
    setModuleData(null);
    setModuleError("");
    setModuleLoading(false);
    if (activeModule === id) {
      setReload((value) => value + 1);
    } else {
      setActiveModule(id);
    }
  }

  function updateProfile(profile) {
    setOverview((current) => ({ ...current, profile }));
    setStudent((current) => ({ ...current, name: profile.name }));
    setSelectedRole(profile.targetRole);
  }

  const profile = overview?.profile;
  let panel = null;
  if (activeModule === "overview" && overview) {
    panel = <OverviewModule overview={overview} onSelect={selectModule} />;
  } else if (activeModule === "profile" && profile) {
    panel = <ProfileModule profile={profile} onSaved={updateProfile} />;
  } else if (activeModule === "resume") {
    panel = <ResumeModule initialAnalysis={moduleData?.analysis} onAnalyzed={() => setReload((value) => value + 1)} />;
  } else if (activeModule === "agents") {
    panel = <AgentTeamModule assessment={moduleData} onSelect={selectModule} />;
  } else if (activeModule === "guidance") {
    panel = <GuidanceModule guidance={moduleData} onSelect={selectModule} />;
  } else if (activeModule === "skills") {
    panel = <SkillGapModule gap={moduleData?.gap} onSelect={selectModule} />;
  } else if (activeModule === "jobs") {
    panel = <JobsModule jobs={moduleData?.jobs} searchContext={moduleData?.searchContext} onSelect={selectModule} />;
  } else if (activeModule === "learning") {
    panel = <LearningModule learningPath={moduleData?.learningPath} />;
  } else if (activeModule === "placements") {
    panel = <PlacementsModule applications={moduleData?.applications} onSelect={selectModule} />;
  }

  if (loading) {
    return <div className="workspace-loading workspace-full-loading"><LoaderCircle /> Getting your workspace ready…</div>;
  }

  return (
    <div className="student-workspace">
      <DashboardTopbar student={student} onLogout={logout} />
      <div className="workspace-layout">
        <aside className="workspace-sidebar">
          <span className="workspace-sidebar-eyebrow">YOUR CAREER SPACE</span>
          <nav aria-label="Student dashboard">
            {modules.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`workspace-nav-item ${activeModule === id ? "active" : ""}`}
                onClick={() => selectModule(id)}
              >
                <Icon size={16} /> <span>{label}</span>
              </button>
            ))}
          </nav>
          <div className="workspace-sidebar-note"><Sparkles size={14} /><p>Your goals shape every recommendation.</p></div>
          <Link to="/" className="workspace-home-link">← Back to Careerly AI</Link>
        </aside>
        <main className="workspace-main">
          {error && <p className="form-error workspace-global-error" role="alert">{error}</p>}
          {moduleError && (
            <p className="form-error workspace-global-error" role="alert">
              {moduleError}{" "}
              <button type="button" className="text-link dashboard-text-link" onClick={() => setReload((value) => value + 1)}>
                Try again
              </button>
            </p>
          )}
          {moduleError ? null : moduleLoading && activeModule !== "profile" && activeModule !== "overview" ? (
            <div className="workspace-loading"><LoaderCircle /> Loading module…</div>
          ) : panel}
        </main>
      </div>
    </div>
  );
}
