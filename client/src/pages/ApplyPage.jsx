import { BriefcaseBusiness, ChevronDown, FileText, Send, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AuthLayout, FormField, LocalForm } from "../components/authShared.jsx";
import { apiRequest } from "../lib/api.js";

export default function ApplyPage() {
  const [searchParams] = useSearchParams();
  const [identity, setIdentity] = useState({ name: "", email: "" });
  const [accountError, setAccountError] = useState("");
  useEffect(() => {
    let active = true;
    apiRequest("/api/auth/me")
      .then(({ student }) => {
        if (active) setIdentity({ name: student.name, email: student.email });
      })
      .catch((error) => {
        if (active && error.status !== 401) setAccountError(error.message);
      });
    return () => { active = false; };
  }, []);

  function changeIdentity(event) {
    setIdentity((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  const roleFromLink = searchParams.get("role") || "";
  const jobId = searchParams.get("jobId") || "";
  const roles = [
    "Software engineering",
    "Product design",
    "Data analytics",
    "Product management",
    "Marketing",
  ];
  const selectedRole = roles.includes(roleFromLink) ? roleFromLink : "";

  return (
    <AuthLayout
      title="Make your next move."
      subtitle="Tell us a little about the opportunity you’re looking for."
      note={accountError || "Your resume is stored privately. If you’re signed in, use the email address on your account."}
      linkText="Just getting started?"
      linkTo="/register"
      linkLabel="Create an account"
    >
      <LocalForm
        variant="apply-form"
        submitText="Continue to opportunities"
        successTitle="A great next step."
        successText="Your application has been received and saved. You can keep moving forward from here."
        onSubmit={(formData) =>
          apiRequest("/api/applications", {
            method: "POST",
            body: formData,
          })
        }
      >
        <input type="hidden" name="jobId" value={jobId} readOnly />
        <FormField
          label="Your name"
          name="name"
          placeholder="Your full name"
          icon={UserRound}
          autoComplete="name"
          value={identity.name}
          onChange={changeIdentity}
        />
        <FormField
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          icon={Send}
          autoComplete="email"
          value={identity.email}
          onChange={changeIdentity}
        />
        <label className="form-field">
          <span>Role you’re interested in</span>
          <div className="input-wrap">
            <BriefcaseBusiness size={16} />
            <select name="role" required defaultValue={selectedRole}>
              <option value="" disabled>
                Select a direction
              </option>
              {roles.map((role) => <option key={role}>{role}</option>)}
              <option>Something else</option>
            </select>
            <ChevronDown className="select-chevron" size={15} />
          </div>
        </label>
        <label className="form-field">
          <span>
            Resume <small>· PDF or DOCX</small>
          </span>
          <div className="input-wrap file-wrap">
            <FileText size={16} />
            <input
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              required
              aria-label="Upload your resume"
            />
          </div>
        </label>
      </LocalForm>
    </AuthLayout>
  );
}

