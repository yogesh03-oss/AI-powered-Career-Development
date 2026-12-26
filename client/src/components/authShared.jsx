import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, CircleHelp, Sparkles } from "lucide-react";
import { Brand } from "./shared.jsx";

export function AuthLayout({
  title,
  subtitle,
  children,
  note,
  linkText,
  linkTo,
  linkLabel,
}) {
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Brand />
        <a href="/">← Back to home</a>
      </div>
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-icon">
          <Sparkles size={19} />
        </div>
        <span className="eyebrow">A NEW CHAPTER, STARTS HERE</span>
        <h1>{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
        {note && (
          <p className="form-note">
            <CircleHelp size={13} />
            {note}
          </p>
        )}
        <p className="auth-switch">
          {linkText}{" "}
          <Link to={linkTo}>
            {linkLabel}
            <ArrowRight size={13} />
          </Link>
        </p>
      </motion.div>
      <div className="auth-bottom">
        Careerly AI <span>·</span> Your future, beautifully in focus.
      </div>
    </div>
  );
}

export function FormField({
  label,
  type = "text",
  placeholder,
  name,
  icon: Icon,
  required = true,
  autoComplete,
  value,
  onChange,
}) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <div className="input-wrap">
        <Icon size={16} />
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          minLength={type === "password" ? 8 : undefined}
        />
      </div>
    </label>
  );
}

export function LocalForm({
  children,
  submitText,
  successTitle = "You’re all set.",
  successText = "Your details have been submitted.",
  variant = "",
  onSubmit,
  onSuccess,
}) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity() || submitting) return;

    setError("");
    setSubmitting(true);
    try {
      const result = await onSubmit(new FormData(event.currentTarget));
      if (onSuccess) {
        onSuccess(result);
      } else {
        setSubmitted(true);
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We couldn’t submit your details. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }
  if (submitted)
    return (
      <div className="form-success">
        <span>
          <CheckCircle2 size={22} />
        </span>
        <h2>{successTitle}</h2>
        <p>{successText}</p>
        <button
          className="button button-secondary"
          onClick={() => setSubmitted(false)}
        >
          Back to form
        </button>
      </div>
    );
  return (
    <form className={`auth-form ${variant}`} onSubmit={handleSubmit}>
      {children}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="button button-primary form-submit"
        disabled={submitting}
        aria-busy={submitting}
      >
        {submitting ? "Please wait…" : submitText}
        <ArrowRight size={16} />
      </button>
    </form>
  );
}

