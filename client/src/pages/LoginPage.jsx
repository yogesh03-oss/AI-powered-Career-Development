import { LockKeyhole, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthLayout, FormField, LocalForm } from "../components/authShared.jsx";
import { apiRequest } from "../lib/api.js";

export default function LoginPage() {
  const navigate = useNavigate();
  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Your next chapter is right where you left it."
      note="Your account is protected with a secure, private session."
      linkText="New around here?"
      linkTo="/register"
      linkLabel="Create an account"
    >
      <LocalForm
        submitText="Log in"
        successTitle="Welcome back."
        successText="You’re signed in. Your next chapter is right where you left it."
        onSubmit={(formData) =>
          apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({
              email: formData.get("email"),
              password: formData.get("password"),
            }),
          })
        }
        onSuccess={(result) =>
          navigate(result.student.role === "admin" ? "/admin" : "/dashboard", {
            replace: true,
          })
        }
      >
        <FormField
          label="Email address"
          name="email"
          type="email"
          placeholder="you@example.com"
          icon={Send}
          autoComplete="email"
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          placeholder="Your password"
          icon={LockKeyhole}
          autoComplete="current-password"
        />
        <a
          className="forgot-link"
          href="mailto:hello@careerly.ai?subject=Password%20reset"
        >
          Forgot your password?
        </a>
      </LocalForm>
    </AuthLayout>
  );
}

