import { LockKeyhole, Send, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthLayout, FormField, LocalForm } from "../components/authShared.jsx";
import { apiRequest } from "../lib/api.js";

export default function RegisterPage() {
  const navigate = useNavigate();
  return (
    <AuthLayout
      title="Let’s get to know you."
      subtitle="Create your free account. Your future is worth a good introduction."
      note="Your password is securely hashed and never stored in plain text."
      linkText="Already have an account?"
      linkTo="/login"
      linkLabel="Log in"
    >
      <LocalForm
        submitText="Create my account"
        successTitle="A lovely place to start."
        successText="Your account is ready. You’re all set to explore your next steps."
        onSubmit={(formData) =>
          apiRequest("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
              name: formData.get("name"),
              email: formData.get("email"),
              password: formData.get("password"),
            }),
          })
        }
        onSuccess={() => navigate("/dashboard", { replace: true })}
      >
        <FormField
          label="Your name"
          name="name"
          placeholder="How should we call you?"
          icon={UserRound}
          autoComplete="name"
        />
        <FormField
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          icon={Send}
          autoComplete="email"
        />
        <FormField
          label="Create a password"
          name="password"
          type="password"
          placeholder="At least 8 characters"
          icon={LockKeyhole}
          autoComplete="new-password"
        />
        <label className="check-field">
          <input required type="checkbox" />
          <span>
            I agree to the{" "}
            <a href="mailto:hello@careerly.ai?subject=Terms%20and%20conditions">
              terms
            </a>{" "}
            and{" "}
            <a href="mailto:hello@careerly.ai?subject=Privacy%20policy">
              privacy policy
            </a>
            .
          </span>
        </label>
      </LocalForm>
    </AuthLayout>
  );
}

