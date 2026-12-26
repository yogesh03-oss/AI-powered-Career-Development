import { useNavigate } from "react-router-dom";
import { KeyRound, LockKeyhole, Send, UserRound } from "lucide-react";
import { AuthLayout, FormField, LocalForm } from "../components/authShared.jsx";
import { apiRequest } from "../lib/api.js";

export default function AdminSetupPage() {
  const navigate = useNavigate();
  return (
    <AuthLayout
      title="Set up your admin account."
      subtitle="Create the first placement administrator for this installation."
      note="This one-time setup requires the ADMIN_SETUP_KEY configured on your server."
      linkText="Already set up?"
      linkTo="/login"
      linkLabel="Log in"
    >
      <LocalForm
        submitText="Create admin account"
        onSubmit={(formData) =>
          apiRequest("/api/admin/bootstrap", {
            method: "POST",
            body: JSON.stringify({
              name: formData.get("name"),
              email: formData.get("email"),
              password: formData.get("password"),
              setupKey: formData.get("setupKey"),
            }),
          })
        }
        onSuccess={() => navigate("/admin", { replace: true })}
      >
        <FormField
          label="Administrator name"
          name="name"
          placeholder="Your name"
          icon={UserRound}
          autoComplete="name"
        />
        <FormField
          label="Administrator email"
          name="email"
          type="email"
          placeholder="admin@example.com"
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
        <FormField
          label="One-time setup key"
          name="setupKey"
          type="password"
          placeholder="The key configured on the server"
          icon={KeyRound}
          autoComplete="off"
        />
      </LocalForm>
    </AuthLayout>
  );
}
