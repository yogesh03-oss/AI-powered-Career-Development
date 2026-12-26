import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, BookOpen, BrainCircuit,
  BriefcaseBusiness, Check, Compass, FileCheck2, FileText, MessageCircle, Network,
  Play, Rocket, Sparkles, Target, TrendingUp, UserRound, UsersRound, WandSparkles,
} from "lucide-react";
import { Brand, ButtonLink, Navbar, Reveal } from "../components/shared.jsx";
import { apiRequest } from "../lib/api.js";

const quickCards = [
  {
    icon: Compass,
    title: "A direction that fits",
    text: "Discover your ideal career path.",
    className: "float-card-one",
  },
  {
    icon: FileCheck2,
    title: "Resume, reimagined",
    text: "Find the strengths worth sharing.",
    className: "float-card-two",
  },
  {
    icon: Target,
    title: "Your next right skill",
    text: "See exactly where to grow next.",
    className: "float-card-three",
  },
  {
    icon: BriefcaseBusiness,
    title: "Made for your next move",
    text: "Meet roles that match your potential.",
    className: "float-card-four",
  },
];

function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE
        </div>
        <h1>
          Your future career,
          <br />
          <em>powered by intelligent AI.</em>
        </h1>
        <p className="hero-subtitle">
          Discover your potential, uncover your strengths, and find a path that
          feels like yours—with a little intelligent help along the way.
        </p>
        <div className="hero-actions">
          <ButtonLink to="/register">Get started free</ButtonLink>
          <a className="text-link" href="#features">
            <span className="play-button">
              <Play size={12} fill="currentColor" />
            </span>{" "}
            Explore the platform
          </a>
        </div>
        <div className="social-proof">
          <div className="avatar-stack" aria-hidden="true">
            {[
              "photo-1534528741775-53994a69daeb",
              "photo-1500648767791-00dcc994a43e",
              "photo-1531123897727-8f129e1688ce",
              "photo-1506794778202-cad84cf45f1d",
            ].map((id) => (
              <img
                key={id}
                src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=72&h=72&q=75`}
                alt=""
              />
            ))}
          </div>
          <span>
            <strong>A brighter way forward.</strong>
            <br />
            Made for the journey you’re on.
          </span>
          <div className="proof-sparkle">
            <Sparkles size={15} />
          </div>
        </div>
      </div>
      <div
        className="hero-art"
        aria-label="Career guidance personalized around a student"
      >
        <div className="hero-glow" />
        <svg
          className="hero-orbit"
          viewBox="0 0 780 520"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M52 340C144 142 251 84 377 91c130 7 207 76 345 16M82 418c126-99 209-123 323-90 139 40 206 4 304-94"
            stroke="#a49ce8"
            strokeOpacity=".39"
            strokeWidth="1.2"
            strokeDasharray="4 7"
          />
          <circle cx="55" cy="337" r="3" fill="#aaa1f1" />
          <circle cx="721" cy="107" r="3" fill="#aaa1f1" />
        </svg>
        <div className="portrait-frame">
          <div
            className="portrait-image"
            role="img"
            aria-label="Student looking thoughtfully toward the future"
          />
          <div className="portrait-caption">
            <span className="caption-orb">
              <Sparkles size={14} />
            </span>
            <span>
              <strong>A future with direction.</strong>
              <small>Let’s find your way there.</small>
            </span>
          </div>
        </div>
        {quickCards.map(({ icon: Icon, title, text, className }, index) => (
          <motion.div
            key={title}
            className={`floating-card ${className}`}
            animate={{ y: [0, index % 2 ? -9 : 8, 0] }}
            transition={{
              duration: 5 + index * 0.7,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.3,
            }}
          >
            <span className="floating-icon">
              <Icon size={17} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </motion.div>
        ))}
        <div className="hero-coordinate">
          A little more you. A lot more possible.
        </div>
      </div>
      <a className="scroll-cue" href="#features" aria-label="Scroll to explore">
        <ArrowDownRight size={15} /> SCROLL TO EXPLORE
      </a>
    </section>
  );
}

const features = [
  {
    icon: UserRound,
    title: "A profile that’s all you",
    text: "Bring your goals, experience, and ambitions together in one thoughtful student profile.",
  },
  {
    icon: FileText,
    title: "Resume clarity",
    text: "Uncover your strengths and get practical, specific ways to tell your story better.",
  },
  {
    icon: Compass,
    title: "Career direction",
    text: "Explore roles that connect your interests and strengths to real-world possibilities.",
  },
  {
    icon: Target,
    title: "Skills with purpose",
    text: "See the gap between where you are and where you want to be—and how to bridge it.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Opportunities that fit",
    text: "Find relevant roles based on your skills, aspirations, and readiness to grow.",
  },
  {
    icon: Rocket,
    title: "Placement, made simpler",
    text: "Keep applications, eligibility, and upcoming interviews moving in one place.",
  },
  {
    icon: BookOpen,
    title: "A learning path of your own",
    text: "Turn your next career move into a flexible, achievable learning roadmap.",
  },
  {
    icon: MessageCircle,
    title: "Interview with confidence",
    text: "Practice common questions and get a little more comfortable with every answer.",
  },
];

function SectionIntro({ eyebrow, title, text, centered = false, number }) {
  return (
    <div className={`section-intro ${centered ? "section-intro-center" : ""}`}>
      <div className="eyebrow">
        {number && <span className="section-number">{number}</span>}
        {eyebrow}
      </div>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function Features() {
  return (
    <section id="features" className="section features-section">
      <Reveal>
        <SectionIntro
          eyebrow="MADE FOR WHAT COMES NEXT"
          title={
            <>
              Everything you need to
              <br />
              <em>find your kind of future.</em>
            </>
          }
          text="A little less guesswork. A little more guidance. Everything you need to take the next step, at your own pace."
          centered
        />
      </Reveal>
      <div className="feature-grid">
        {features.map(({ icon: Icon, title, text }, index) => (
          <Reveal key={title} delay={(index % 4) * 0.07}>
            <article className="feature-card">
              <span className="feature-icon">
                <Icon size={19} strokeWidth={1.7} />
              </span>
              <span className="feature-index">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <ArrowUpRight className="feature-arrow" size={17} />
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

const steps = [
  ["01", "Start with you", "Create a profile that tells us what matters."],
  ["02", "Bring your resume", "Share your experience, wherever it starts."],
  ["03", "Meet your AI team", "A thoughtful read on your skills and story."],
  ["04", "Find your direction", "Explore career paths that feel like a fit."],
  ["05", "See the skills gap", "Turn what’s missing into a clear next step."],
  ["06", "Find your matches", "Discover roles that meet you where you are."],
  ["07", "Grow with a plan", "Learn with a roadmap built around your goals."],
  ["08", "Make your move", "Track every application, interview, and win."],
];

function HowItWorks() {
  return (
    <section id="how-it-works" className="section steps-section">
      <Reveal>
        <SectionIntro
          eyebrow="YOUR JOURNEY, AT YOUR PACE"
          title={
            <>
              A clearer path from here
              <br />
              <em>to where you want to be.</em>
            </>
          }
          text="One thoughtful step at a time. Your path may be personal, but you never have to figure it all out alone."
        />
      </Reveal>
      <div className="steps-layout">
        <div className="steps-visual">
          <div className="steps-orbit orbit-outer" />
          <div className="steps-orbit orbit-inner" />
          <div className="steps-center">
            <span>
              <Sparkles size={24} />
            </span>
            <strong>
              Your future,
              <br />
              in motion.
            </strong>
            <small>ONE STEP AT A TIME</small>
          </div>
          <div className="steps-badge steps-badge-a">
            <UserRound size={15} /> Your story
          </div>
          <div className="steps-badge steps-badge-b">
            <BrainCircuit size={15} /> AI guidance
          </div>
          <div className="steps-badge steps-badge-c">
            <BriefcaseBusiness size={15} /> Your next role
          </div>
          <span className="steps-dot dot-a" />
          <span className="steps-dot dot-b" />
          <span className="steps-dot dot-c" />
        </div>
        <div className="steps-list">
          {steps.map(([number, title, text], index) => (
            <Reveal key={number} delay={index * 0.035}>
              <div className="step-row">
                <span className="step-number">{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
                <span className="step-check">
                  <Check size={14} />
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const agentList = [
  [
    "Resume reader",
    "Finds the experience and strengths hiding in plain sight.",
    FileCheck2,
  ],
  [
    "Career guide",
    "Connects what you love with where the world is going.",
    Compass,
  ],
  [
    "Skills scout",
    "Helps you see what to learn next and why it matters.",
    Target,
  ],
  [
    "Opportunity finder",
    "Brings the right roles closer to your next step.",
    BriefcaseBusiness,
  ],
  [
    "Learning planner",
    "Maps an achievable route from curious to capable.",
    BookOpen,
  ],
  [
    "Interview partner",
    "Helps you practice, prepare, and show up as yourself.",
    MessageCircle,
  ],
  [
    "Placement companion",
    "Keeps applications, interviews, and updates in view.",
    UsersRound,
  ],
  [
    "AI coordinator",
    "Brings every insight together around your goals.",
    Network,
  ],
];

function Agents() {
  return (
    <section id="agents" className="section agents-section">
      <Reveal>
        <SectionIntro
          eyebrow="THOUGHTFULLY WORKING TOGETHER"
          title={
            <>
              Meet the team that’s
              <br />
              <em>in your corner.</em>
            </>
          }
          text="Not one-size-fits-all AI. A team of focused career companions, each bringing a different perspective to your next move."
          centered
        />
      </Reveal>
      <div className="agent-showcase">
        <div className="agent-hub">
          <span className="hub-sparkle">
            <Sparkles size={23} />
          </span>
          <strong>
            Your career
            <br />
            co-pilot
          </strong>
          <small>ALL HERE FOR YOU</small>
        </div>
        {agentList.map(([name, text, Icon], i) => (
          <Reveal key={name} delay={i * 0.045}>
            <article className={`agent-card agent-card-${i + 1}`}>
              <span className="agent-icon">
                <Icon size={18} />
              </span>
              <div>
                <h3>{name}</h3>
                <p>{text}</p>
              </div>
              <span className="agent-online" aria-label="Ready">
                <span />
              </span>
            </article>
          </Reveal>
        ))}
        <div className="agent-lines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
      <p className="agent-footnote">
        <span className="live-dot" /> Different perspectives. One path that’s
        yours.
      </p>
    </section>
  );
}

const roadmap = [
  { title: "JavaScript, deeply", tag: "REFINE", percent: "100%", done: true },
  {
    title: "React & modern UI",
    tag: "IN PROGRESS",
    percent: "68%",
    progress: 68,
  },
  { title: "Node.js & APIs", tag: "UP NEXT", percent: "32%", progress: 32 },
  { title: "Your full-stack project", tag: "MILESTONE", percent: "—" },
];

function Learning() {
  return (
    <section id="learning" className="section learning-section">
      <div className="learning-copy">
        <Reveal>
          <SectionIntro
            eyebrow="A ROADMAP THAT MOVES WITH YOU"
            title={
              <>
                Learn what matters.
                <br />
                <em>Become what’s next.</em>
              </>
            }
            text="Your goals deserve more than a generic course list. Get a flexible learning plan built around the role you’re reaching for."
          />
        </Reveal>
        <Reveal>
          <div className="learning-points">
            <p>
              <span>
                <Check size={14} />
              </span>{" "}
              Skills chosen for your target role
            </p>
            <p>
              <span>
                <Check size={14} />
              </span>{" "}
              Progress you can actually see
            </p>
            <p>
              <span>
                <Check size={14} />
              </span>{" "}
              Projects that put learning to work
            </p>
          </div>
          <ButtonLink to="/register">Build my learning path</ButtonLink>
        </Reveal>
      </div>
      <Reveal className="roadmap-reveal">
        <div className="roadmap-card">
          <div className="roadmap-top">
            <span className="roadmap-label">
              <span className="live-dot" /> YOUR PERSONAL ROADMAP
            </span>
            <button aria-label="Roadmap options" className="dots-button">
              ···
            </button>
          </div>
          <div className="roadmap-role">
            <span className="role-icon">
              <Network size={19} />
            </span>
            <div>
              <small>YOUR NORTH STAR</small>
              <h3>Full Stack Developer</h3>
            </div>
            <span className="role-arrow">
              <ArrowUpRight size={17} />
            </span>
          </div>
          <div className="roadmap-progress-label">
            <span>Your path to ready</span>
            <strong>68%</strong>
          </div>
          <div className="progress-track">
            <span style={{ width: "68%" }} />
          </div>
          <div className="roadmap-modules">
            {roadmap.map((item) => (
              <div
                key={item.title}
                className={`roadmap-module ${item.done ? "module-done" : ""}`}
              >
                <span className="module-node">
                  {item.done ? <Check size={12} /> : <span />}
                </span>
                <div className="module-content">
                  <div>
                    <h4>{item.title}</h4>
                    <small>{item.tag}</small>
                  </div>
                  <strong>{item.percent}</strong>
                </div>
                {item.progress && (
                  <div className="module-progress">
                    <span style={{ width: `${item.progress}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="roadmap-tip">
            <span>
              <WandSparkles size={16} />
            </span>
            <p>
              <strong>A little nudge for next.</strong>
              <br />
              Try building a small API with Node.js.
            </p>
            <ArrowRight size={15} />
          </div>
          <div className="roadmap-week">
            <span>YOUR PACE, YOUR CALL</span>
            <strong>
              <TrendingUp size={14} /> 4 hrs / week
            </strong>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const placementStats = [
  [
    "01",
    "Eligibility, made clear",
    "Know where you stand before the application window opens.",
  ],
  [
    "02",
    "A match worth making",
    "Bring the right student and opportunity into the same room.",
  ],
  [
    "03",
    "Every step, in view",
    "Keep interviews, applications, and updates in one calm place.",
  ],
];

function Placement() {
  return (
    <section id="placement" className="section placement-section">
      <div className="placement-copy">
        <Reveal>
          <SectionIntro
            eyebrow="THE RIGHT OPPORTUNITY, RIGHT ON TIME"
            title={
              <>
                Smarter placements.
                <br />
                <em>More meaningful starts.</em>
              </>
            }
            text="From the first eligibility check to the offer letter, the details stay in view—so you can focus on what comes next."
          />
        </Reveal>
        <div className="placement-points">
          {placementStats.map(([num, title, desc]) => (
            <Reveal key={num}>
              <div className="placement-point">
                <span>{num}</span>
                <div>
                  <strong>{title}</strong>
                  <p>{desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <ButtonLink to="/apply">Explore opportunities</ButtonLink>
      </div>
      <Reveal className="placement-reveal">
        <div className="placement-window">
          <div className="window-top">
            <div className="window-dots">
              <span />
              <span />
              <span />
            </div>
            <span className="window-heading">Your placement desk</span>
            <span className="window-avatar">A</span>
          </div>
          <div className="placement-welcome">
            <div>
              <small>MONDAY, OCTOBER 14</small>
              <h3>
                Your next move, <em>in view.</em>
              </h3>
            </div>
            <span className="welcome-icon">
              <Sparkles size={17} />
            </span>
          </div>
          <div className="placement-stats">
            <div>
              <small>YOUR APPLICATIONS</small>
              <strong>
                08 <span>+2 this week</span>
              </strong>
            </div>
            <div>
              <small>INTERVIEWS AHEAD</small>
              <strong>
                03 <span className="stat-blue">one tomorrow</span>
              </strong>
            </div>
          </div>
          <div className="opportunity-heading">
            <strong>Good fits for you</strong>
            <a href="#placement">
              View all <ArrowRight size={13} />
            </a>
          </div>
          <div className="opportunity-row">
            <span className="company-mark company-lavender">v</span>
            <div className="opportunity-info">
              <strong>Associate Product Designer</strong>
              <small>Vercel · Remote · Full-time</small>
            </div>
            <span className="fit-score">94% fit</span>
          </div>
          <div className="opportunity-row">
            <span className="company-mark company-blue">s</span>
            <div className="opportunity-info">
              <strong>Frontend Engineer, Early Career</strong>
              <small>Linear · New York · Hybrid</small>
            </div>
            <span className="fit-score">89% fit</span>
          </div>
          <div className="interview-strip">
            <span className="calendar-icon">
              <BriefcaseBusiness size={15} />
            </span>
            <span>
              <strong>Interview with Figma</strong>
              <small>Tomorrow, 10:30 am · Product Design</small>
            </span>
            <span className="interview-dot" />
          </div>
          <div className="window-footer">
            <span>
              <span className="live-dot" /> YOUR NEXT CHAPTER, IN GOOD HANDS
            </span>
            <BarChart3 size={15} />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const testimonials = [
  {
    name: "Maya Chen",
    role: "Now: Product designer",
    quote:
      "I finally had a way to connect the things I’m good at with the work I actually wanted to do.",
    id: "photo-1534528741775-53994a69daeb",
  },
  {
    name: "Ethan Williams",
    role: "Now: Software engineer",
    quote:
      "The roadmap made a career change feel less like a leap and more like a series of doable steps.",
    id: "photo-1500648767791-00dcc994a43e",
  },
  {
    name: "Aisha Patel",
    role: "Now: Data analyst",
    quote:
      "It helped me show up to interviews as a more confident version of myself. That made all the difference.",
    id: "photo-1531123897727-8f129e1688ce",
  },
];

function Testimonials() {
  return (
    <section className="section testimonials-section">
      <Reveal>
        <SectionIntro
          eyebrow="A LITTLE MORE CONFIDENCE GOES A LONG WAY"
          title={
            <>
              Good things begin
              <br />
              <em>with believing you can.</em>
            </>
          }
          centered
        />
      </Reveal>
      <div className="testimonial-grid">
        {testimonials.map((person, i) => (
          <Reveal key={person.name} delay={i * 0.08}>
            <article className="testimonial-card">
              <div className="quote-mark">“</div>
              <p>{person.quote}</p>
              <div className="testimonial-person">
                <img
                  src={`https://images.unsplash.com/${person.id}?auto=format&fit=crop&w=96&h=96&q=80`}
                  alt=""
                />
                <span>
                  <strong>{person.name}</strong>
                  <small>{person.role}</small>
                </span>
                <span className="sample-tag">SAMPLE</span>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <p className="sample-note">
        Illustrative sample testimonials. Individual experiences will vary.
      </p>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="pricing-strip">
      <div>
        <span className="eyebrow">
          <Sparkles size={13} /> MADE FOR YOUR NEXT CHAPTER
        </span>
        <h2>
          Your next step shouldn’t
          <br />
          <em>come with a price tag.</em>
        </h2>
        <p>
          Get started for free. Find your direction, meet your AI team, and
          build a path that fits.
        </p>
      </div>
      <ButtonLink to="/register">Find my direction</ButtonLink>
    </section>
  );
}

function Footer({ sessionStatus, dashboardPath }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <Brand />
          <p>
            A little more clarity for wherever
            <br />
            you’re headed next.
          </p>
          <a href="mailto:hello@careerly.ai" className="footer-email">
            hello@careerly.ai <ArrowUpRight size={13} />
          </a>
        </div>
        <div className="footer-column">
          <strong>EXPLORE</strong>
          <a href="/#features">Features</a>
          <a href="/#how-it-works">How it works</a>
          <a href="/#agents">AI companions</a>
          <a href="/#placement">Placements</a>
        </div>
        <div className="footer-column">
          <strong>YOUR ACCOUNT</strong>
          {sessionStatus === "authenticated" ? (
            <Link to={dashboardPath}>Open workspace</Link>
          ) : sessionStatus === "checking" ? (
            <span role="status">Checking session…</span>
          ) : (
            <>
              <Link to="/register">Get started</Link>
              <Link to="/login">Log in</Link>
            </>
          )}
          <Link to="/apply">Explore opportunities</Link>
        </div>
        <div className="footer-column">
          <strong>THE DETAILS</strong>
          <a href="mailto:hello@careerly.ai">Contact</a>
          <a href="mailto:hello@careerly.ai?subject=Privacy%20policy">
            Privacy policy
          </a>
          <a href="mailto:hello@careerly.ai?subject=Terms%20and%20conditions">
            Terms &amp; conditions
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2025 Careerly AI. A clearer path forward.</span>
        <span>
          Made for the possibilities ahead <Sparkles size={13} />
        </span>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const [sessionStatus, setSessionStatus] = useState("checking");
  const [student, setStudent] = useState(null);
  const [sessionCheck, setSessionCheck] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest("/api/auth/me")
      .then(({ student: currentStudent }) => {
        if (!active) return;
        setStudent(currentStudent);
        setSessionStatus("authenticated");
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          setStudent(null);
          setSessionStatus("anonymous");
        } else {
          setSessionStatus("error");
        }
      });
    return () => {
      active = false;
    };
  }, [sessionCheck]);

  const dashboardPath = student?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <>
      <Navbar
        sessionStatus={sessionStatus}
        dashboardPath={dashboardPath}
        onRetrySessionCheck={() => setSessionCheck((value) => value + 1)}
      />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Agents />
        <Learning />
        <Placement />
        <Testimonials />
        <Pricing />
      </main>
      <Footer sessionStatus={sessionStatus} dashboardPath={dashboardPath} />
    </>
  );
}

