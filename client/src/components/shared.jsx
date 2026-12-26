import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, CircleHelp, Menu, Sparkles, X } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

export function Reveal({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

export function Brand({ light = false }) {
  return (
    <Link
      to="/"
      aria-label="Careerly AI home"
      className={`brand ${light ? "brand-light" : ""}`}
    >
      <span className="brand-mark">
        <Sparkles size={17} strokeWidth={1.8} />
      </span>
      <span>
        Careerly<span className="brand-ai"> AI</span>
      </span>
    </Link>
  );
}

export function ButtonLink({ to, children, secondary = false, className = "" }) {
  return (
    <Link
      to={to}
      className={`button ${secondary ? "button-secondary" : "button-primary"} ${className}`}
    >
      {children}
      {!secondary && <ArrowRight size={16} />}
    </Link>
  );
}

export function Navbar({
  sessionStatus,
  dashboardPath,
  onRetrySessionCheck,
}) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const links = [
    ["Features", "#features"],
    ["How it works", "#how-it-works"],
    ["AI agents", "#agents"],
    ["Placement", "#placement"],
    ["Pricing", "#pricing"],
  ];
  return (
    <header className="nav-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <Brand />
        <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
          {links.map(([label, href]) => (
            <a
              key={label}
              href={location.pathname === "/" ? href : `/${href}`}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
          {sessionStatus === "authenticated" && (
            <Link
              to={dashboardPath}
              className="nav-login mobile-login"
              onClick={() => setOpen(false)}
            >
              Open dashboard
            </Link>
          )}
          {sessionStatus === "anonymous" && (
            <Link
              to="/login"
              className="nav-login mobile-login"
              onClick={() => setOpen(false)}
            >
              Log in
            </Link>
          )}
          {sessionStatus === "checking" && (
            <span className="nav-login mobile-login" role="status">
              Checking session…
            </span>
          )}
          {sessionStatus === "error" && (
            <button
              type="button"
              className="nav-login mobile-login"
              onClick={() => {
                onRetrySessionCheck();
                setOpen(false);
              }}
            >
              Retry sign-in check
            </button>
          )}
        </div>
        <div className="nav-actions">
          {sessionStatus === "authenticated" && (
            <ButtonLink to={dashboardPath} className="nav-cta">
              Open workspace
            </ButtonLink>
          )}
          {sessionStatus === "anonymous" && (
            <>
              <Link to="/login" className="nav-login">
                Log in
              </Link>
              <ButtonLink to="/register" className="nav-cta">
                Get started
              </ButtonLink>
            </>
          )}
          {sessionStatus === "checking" && (
            <span className="nav-login" role="status">
              Checking session…
            </span>
          )}
          {sessionStatus === "error" && (
            <button
              type="button"
              className="nav-login"
              onClick={onRetrySessionCheck}
            >
              Retry sign-in check
            </button>
          )}
        </div>
        <button
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>
    </header>
  );
}

