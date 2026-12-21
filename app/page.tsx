
"use client";

import Image from "next/image";
import {
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { olistCaseStudy } from "./content/olist-case-study";
import { ThemeToggle } from "./theme-toggle";

import type { Turn as ChatMessage } from "./content/assistant";
import { ChatAnswer } from "./chat-answer";
import { replyLanguage, type Language } from "./content/language";
import { ModelControl } from "./model-control";
import { record } from "./analytics-events";

import { courses, credentials, site, sqlProject } from "./content/portfolio";
import { student } from "./content/student-insights";
import { Histogram, MetricGrid, ProjectCard, SqlResources, WorkbookLink } from "./project-views";

const skills = [
  { name: "Excel", group: "Data tools", evidence: "Two case studies" },
  { name: "SQL", group: "Data tools", evidence: "Project queries" },
  { name: "Power BI", group: "Data tools", evidence: "Developing" },
  { name: "Python", group: "Data tools", evidence: "IBM coursework" },
  { name: "Business Analysis", group: "Business", evidence: "Developing" },
  { name: "Case Competitions", group: "Business", evidence: "Developing" },
];

const suggestedQuestions = [
  "সুহেলের প্রজেক্টগুলো কী কী?",
  "Explain the Olist project.",
  "সুহেলের Excel skills সম্পর্কে বলো।",
  "What makes Suhel suitable for an internship?",
  "What did the student performance project find?",
  "SQL project e ki ki korse?",
];

const navLinks = [
  ["Home", "home"],
  ["Projects", "projects"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Education", "education"],
  ["Credentials", "certificates"],
  ["Ask AI", "ask-suhel-ai"],
  ["Contact", "contact"],
];

function SectionHeading({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );
}

function StatusBadge({
  children,
  tone = "pending",
}: {
  children: React.ReactNode;
  tone?: "known" | "pending" | "soon";
}) {
  return (
    <span className={`status-badge status-${tone}`}>
      {children}
    </span>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatLanguage, setChatLanguage] = useState<Language>("en");
  const bengali = chatLanguage === "bn";

  const chatLogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = chatLogRef.current;
    if (!log) return;
    // Keep the beginning of a long answer in view, including on small screens.
    const last = log.lastElementChild;
    log.scrollTop = last instanceof HTMLElement && last.offsetHeight > log.clientHeight - 24
      ? last.offsetTop - 10 : log.scrollHeight;
  }, [messages]);

  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const [deviceReady, setDeviceReady] = useState(false);
  const [feedback, setFeedback] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  async function copyAnswer(text: string, lang: Language) {
    try { await navigator.clipboard.writeText(text); setFeedback(lang === "bn" ? "উত্তর কপি হয়েছে।" : "Answer copied."); }
    catch { setFeedback(lang === "bn" ? "কপি করা যায়নি। লেখাটি নির্বাচন করে কপি করুন।" : "Copy unavailable. Select the answer text to copy it."); }
  }
  function clearChat() {
    if (pending.current) return;
    setMessages([]); setChatInput(""); setFeedback(bengali ? "কথোপকথন মুছে ফেলা হয়েছে।" : "Conversation cleared."); inputRef.current?.focus();
  }
  async function askQuestion(question: string, retry = false, useDevice = false) {
    const cleaned = question.trim().slice(0, 600);
    if (!cleaned || pending.current) return;
    pending.current = true;
    const language = replyLanguage(cleaned, chatLanguage);
    setChatLanguage(language);
    setBusy(true);
    setFeedback("");
    const history = (retry ? messages.slice(0,-2) : messages).slice(-10);
    if (!retry) { setChatInput(""); record("question"); }
    setMessages([...history, {role:"user",text:cleaned,language}]);
    const panel = chatLogRef.current?.parentElement;
    if (panel && panel.getBoundingClientRect().top > window.innerHeight * 0.35) {
      panel.scrollIntoView({block:"start"});
    }
    try {
      const response = useDevice
        ? await (await import("./content/assistant")).answer(cleaned, history, true)
        : await (await import("./content/chat-client")).askPortfolio(cleaned, history);
      if (useDevice && response.mode !== "On-device AI") setFeedback("Local generation is unavailable. Showing portfolio evidence.");
      setMessages(current => [...current, response]);
    } catch {
      setMessages(current => [...current, {role: "assistant", language, text: language === "bn" ? "তথ্য পাওয়া যায়নি। আবার চেষ্টা করুন।" : "I couldn’t load the portfolio evidence. Please try again."}]);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const submitQuestion = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestion(chatInput);
  };

  const submitOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      askQuestion(chatInput);
    }
  };

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header" onKeyDown={event => {
        if (event.key === "Escape" && menuOpen) {
          setMenuOpen(false);
          menuButton.current?.focus();
        }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
      }}>
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)} aria-label="Sheikh Suhel Ahmed, home">
          <span className="brand-mark">SA</span>
          <span className="brand-copy">
            <strong>Sheikh Suhel Ahmed</strong>
            <small>Data &amp; Business Analytics</small>
          </span>
        </a>

        <div className="header-actions">
          <ThemeToggle />
          <button
            className="icon-button menu-toggle"
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            aria-label="Toggle navigation"
          >
            <span aria-hidden="true">{menuOpen ? "×" : "≡"}</span>
          </button>
        </div>

        <nav
          className={menuOpen ? "main-nav nav-open" : "main-nav"}
          id="primary-nav" aria-label="Primary navigation"
        >
          {navLinks.map(([label, id]) => (
            <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main-content">
        <section className="hero section-wrap" id="home">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="hero-copy">
            <div className="hero-kicker"><span /> BBA student · North South University</div>
            <h1>Sheikh Suhel Ahmed<span>Data &amp; Business Analytics</span></h1>
            <p className="hero-lead">
              I’m completing my third semester at North South University. I use Excel and SQL to study delivery times, trace product sales and explain patterns in student performance.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">View projects <span aria-hidden="true">↓</span></a>
              <a className="button button-secondary" href={site.cv} download>Download CV <span aria-hidden="true">↓</span></a>
              <a className="button button-quiet" href="#ask-suhel-ai">Ask Suhel AI <span aria-hidden="true">↗</span></a>
            </div>
            <div className="hero-notes" aria-label="Project highlights">
              <div><strong>99,441</strong><span>Olist orders</span></div>
              <div><strong>10</strong><span>Sales territories</span></div>
              <div><strong>16</strong><span>Majors analysed</span></div>
            </div>
          </div>
          <aside className="profile-panel" aria-label="Profile">
            <div className="headshot-frame">
              <Image
                src={site.portrait}
                alt="Sheikh Suhel Ahmed wearing a navy suit and red tie"
                fill
                sizes="(max-width: 480px) 125vw, (max-width: 860px) 620px, (max-width: 1120px) 56vw, 580px"
                preload
              />
            </div>
            <div className="profile-links">
              <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <a href={site.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a href="#contact">Contact ↓</a>
            </div>
          </aside>
        </section>

        <section className="projects section-wrap content-section" id="projects">
          <SectionHeading eyebrow="Projects" title="Selected projects"
            body="Explore the questions behind each analysis, check the results and download the available files." />
          <ProjectCard title={olistCaseStudy.title} href={`/projects/${olistCaseStudy.slug}`} category="E-commerce" tool="Microsoft Excel"
            overview={olistCaseStudy.subtitle} techniques={["Formulas", "Pivot tables", "KPI summary", "Charts"]}
            result="91.9% of orders with known delivery timing arrived on time. I kept 2,965 orders with missing timing separate.">
            <MetricGrid card label="Olist project metrics" metrics={olistCaseStudy.metrics.slice(0, 4)} />
          </ProjectCard>
          <ProjectCard title={student.title} href={student.path} category="Descriptive statistics" tool="Microsoft Excel"
            overview={student.overview} techniques={student.techniques} resources={<WorkbookLink />}
            result="The mean CGPA was 3.17 with a sample standard deviation of 0.38. Of the 50 students, 36 (72%) had a CGPA of at least 3.00.">
            <Histogram compact />
          </ProjectCard>
          <ProjectCard title={sqlProject.title} href={sqlProject.path} category="Product sales" tool="SQL · CSV"
            overview={sqlProject.overview} techniques={sqlProject.techniques} resources={<SqlResources />} result={sqlProject.unit}>
            <MetricGrid card label="SQL project metrics" metrics={sqlProject.metrics} />
          </ProjectCard>
        </section>

        <section className="about section-wrap content-section" id="about">
          <SectionHeading eyebrow="About me" title="How I approach analysis"
            body="I’m looking for an internship in data analysis, business analysis or finance analytics." />
          <div className="about-grid">
            <div className="about-statement">
              <span className="statement-mark" aria-hidden="true">“</span>
              <p>Before I report a percentage, I check which records belong in the calculation. In my delivery study, that meant separating late orders from orders with missing dates.</p>
            </div>
            <div className="principles-card">
              <p className="card-label">What I practise</p>
              <ul>
                <li><span>01</span> Define what each row represents.</li>
                <li><span>02</span> Check missing values and totals.</li>
                <li><span>03</span> Explain what the data can support.</li>
              </ul>
              <div className="verified-summary">
                <StatusBadge tone="known">Currently learning</StatusBadge>
                <p>I’m developing my Power BI and Python skills and learning how to approach business cases.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="skills section-wrap content-section" id="skills">
          <SectionHeading
            eyebrow="Skills"
            title="Skills in practice"
            body="Explore the project and course evidence behind each skill."
          />

          <div className="skills-grid">
            {skills.map((skill, index) => (
              <article className="skill-card" key={skill.name}>
                <div className="skill-index">0{index + 1}</div>
                <div>
                  <p>{skill.group}</p>
                  <h3>{skill.name}</h3>
                </div>
                <StatusBadge tone={skill.evidence === "Developing" ? "soon" : "known"}>
                  {skill.evidence}
                </StatusBadge>
              </article>
            ))}
          </div>
        </section>

        <section className="education section-wrap content-section" id="education">
          <SectionHeading
            eyebrow="Education"
            title="Academic background"
            body="BBA student at North South University."
          />

          <article className="education-card">
            <div className="education-year">
              <span>2029</span>
              <small>Expected graduation</small>
            </div>

            <div className="education-main">
              <div className="education-title-row">
                <div>
                  <p>Bachelor of Business Administration</p>
                  <h3>North South University</h3>
                </div>
                <StatusBadge tone="known">Completing 3rd semester</StatusBadge>
              </div>

              <div className="education-details">
                <div>
                  <span>Degree</span>
                  <strong>Bachelor of Business Administration</strong>
                </div>
                <div>
                  <span>Intended major</span>
                  <strong>Management Information Systems</strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong>Completing 3rd semester</strong>
                </div>
                <div>
                  <span>Expected graduation</span>
                  <strong>2029</strong>
                </div>
              </div>
            </div>
          </article>
        </section>


        <section className="credentials section-wrap content-section" id="certificates">
          <SectionHeading eyebrow="Professional development" title="Certificates and training"
            body="View the original certificates or check the issuer records where available." />
          {credentials.map(item => (
            <article className="certificate-card" key={item.pdf}>
              <div className="certificate-mark" aria-hidden="true">{item.mark}</div>
              <div className="certificate-copy">
                <p>{item.issuer}</p>
                <h3>{item.title}</h3>
                <span className="credential-detail">{item.detail}</span>
              </div>
              <div className="certificate-actions">
                <a className="button button-secondary" href={item.pdf} target="_blank" rel="noreferrer" aria-label={`View ${item.title} certificate`}>View PDF ↗</a>
                {"verify" in item && <a className="resource-link" href={item.verify} target="_blank" rel="noreferrer" aria-label={`Verify ${item.title}`}>Verify ↗</a>}
                <a className="resource-link" href={item.pdf} download aria-label={`Download ${item.title} certificate`}>Download ↓</a>
              </div>
            </article>
          ))}
          <article className="certificate-card">
            <div className="certificate-mark" aria-hidden="true">GP</div>
            <div className="certificate-copy">
              <p>Grameenphone Academy</p>
              <h3>Data Analytics in the AI Era</h3>
              <ul className="training-list">
                {courses.map(course => (
                  <li key={course.pdf}><a className="resource-link" href={course.pdf} target="_blank" rel="noreferrer">{course.name} ↗</a> <span>{course.date}</span></li>
                ))}
              </ul>
            </div>
          </article>
          <article className="certificate-card">
            <div className="certificate-mark" aria-hidden="true">IBM</div>
            <div className="certificate-copy">
              <p>Additional training</p>
              <h3>IBM Generative AI</h3>
            </div>
          </article>
        </section>

        <section className="ai-section section-wrap content-section" id="ask-suhel-ai">
          <SectionHeading
            eyebrow="Ask Suhel AI"
            title="Ask about my work"
            body="Ask in English, বাংলা or Banglish. Follow up about a result, a technique or a credential."
          />

          <div className="ai-grid">
            <div className="ai-context">
              <div className="ai-badge">
                <span>AI</span>
                <i />
              </div>

              <h3 lang={chatLanguage}>{bengali ? "একটি প্রশ্ন বেছে নিন" : "Try a question"}</h3>
              <p lang={chatLanguage}>{bengali ? "চাইলে নিজের ভাষায়ও প্রশ্ন লিখতে পারেন।" : "Choose a prompt or write your own question."}</p>

              <div className="question-list">
                {suggestedQuestions.map((question) => (
                  <button key={question} disabled={busy} type="button" onClick={() => askQuestion(question)}>
                    <span lang={/[\u0980-\u09ff]/.test(question) ? "bn" : "en"}>{question}</span>
                    <b aria-hidden="true">→</b>
                  </button>
                ))}
              </div>

              <div className="local-note" lang={chatLanguage}>
                <span>{bengali ? "উত্তর যেভাবে তৈরি হয়" : "How answers work"}</span>
                <p>{bengali
                  ? "ক্লাউড AI চালু থাকলে আপনার প্রশ্ন, আগের সর্বোচ্চ তিনটি প্রশ্ন ও পোর্টফোলিওর প্রাসঙ্গিক তথ্য Groq-এ পাঠানো হতে পারে। ব্যক্তিগত তথ্য লিখবেন না।"
                  : "When cloud AI is on, Groq may receive your question, up to three earlier questions and relevant portfolio information. Please leave out personal details."}</p>
                <ModelControl onReady={setDeviceReady} language={chatLanguage} />
              </div>
            </div>

            <div className="chat-window">
              <div className="chat-header">
                <div>
                  <span className="chat-avatar">SA</span>
                  <p>
                    <strong>Ask Suhel AI</strong>
                    <small><i /> English · <span lang="bn">বাংলা</span> · Banglish</small>
                  </p>
                </div>
                <button className="chat-action" disabled={busy || !messages.length} onClick={clearChat} lang={chatLanguage}>{bengali ? "চ্যাট মুছুন" : "Clear conversation"}</button>
              </div>

              <div className="chat-log" ref={chatLogRef} role="log" aria-label="Ask Suhel AI" aria-live="polite" aria-relevant="additions" tabIndex={0}>
                {!messages.length && <div className="chat-welcome">
                  <p>Hi! I’m Ask Suhel AI. Ask me about Suhel’s background, projects, skills or career interests.</p>
                  <p lang="bn">হ্যালো! সুহেলের পড়াশোনা, প্রজেক্ট, দক্ষতা বা পেশাগত আগ্রহ নিয়ে প্রশ্ন করতে পারেন।</p>
                </div>}
                {messages.map((message, index) => {
                  const bn = message.language === "bn";
                  const lang = message.language ?? "en";
                  const latest = index === messages.length-1 && messages[index-1]?.role === "user";
                  const label = bn && message.mode === "Portfolio sources" ? "পোর্টফোলিওর তথ্য" :
                    bn && message.mode === "Cloud AI" ? "ক্লাউড AI" : message.mode;
                  return (
                    <div className={`chat-message message-${message.role}`} key={index} lang={lang}>
                      {message.role === "assistant" && <span className="message-avatar" aria-hidden="true">AI</span>}
                      <div className="answer-body">
                        {label && <small className="response-mode">{label}{message.model && " · " + message.model}</small>}
                        {message.role === "assistant" ? <ChatAnswer text={message.text} /> : <p>{message.text}</p>}
                        {!!message.references?.length && <div className="answer-sources">
                          {message.references.map(source => <a className="source-link" key={source.id} href={source.href}
                            download={/\.(xlsx|csv|sql)$/.test(source.href) && source.href.startsWith("/") || undefined}>
                            {source.label ?? source.title} <span aria-hidden="true">↗</span>
                          </a>)}
                        </div>}
                        {message.notice && <small>{message.notice}</small>}
                        {message.role === "assistant" && <div className="answer-actions">
                          <button className="chat-action" onClick={() => copyAnswer(message.text,lang)}>{bn ? "কপি করুন" : "Copy answer"}</button>
                          {latest && <>
                            <button className="chat-action" disabled={busy} onClick={() => askQuestion(messages[index-1].text,true)}>{bn ? "আবার চেষ্টা করুন" : "Retry"}</button>
                            {deviceReady && !bn && message.mode === "Portfolio sources" && message.source &&
                              <button className="chat-action" disabled={busy} onClick={() => askQuestion(messages[index-1].text,true,true)}>Expand on device</button>}
                          </>}
                        </div>}
                      </div>
                    </div>
                  );
                })}
              </div>
              <small role="status" className="chat-feedback" lang={chatLanguage}>{busy
                ? <><span className="typing" aria-hidden="true"><i /><i /><i /></span>{bengali ? "পোর্টফোলিও থেকে তথ্য খুঁজছি…" : "Checking the portfolio…"}</>
                : feedback}</small>
              <form className="chat-form" onSubmit={submitQuestion}>
                <label className="sr-only" htmlFor="recruiter-question">
                  Ask a recruiter question
                </label>
                <textarea
                  ref={inputRef}
                  rows={2}
                  aria-describedby="chat-keys"
                  id="recruiter-question"
                  maxLength={600}
                  value={chatInput}
                  onChange={(event) => setChatInput(event.target.value)}
                  onKeyDown={submitOnEnter}
                  placeholder={bengali ? "সুহেল সম্পর্কে প্রশ্ন করুন…" : "Ask a question · প্রশ্ন করুন…"}
                  autoComplete="off"
                />
                <button lang={chatLanguage} disabled={busy || !chatInput.trim()} type="submit" aria-label={bengali ? "প্রশ্ন পাঠান" : "Send question"}>↑</button>
              </form>

              <p className="chat-disclaimer">
                <span id="chat-keys" lang={chatLanguage}>{bengali ? "পাঠাতে Enter · নতুন লাইনে Shift+Enter" : "Enter to send · Shift+Enter for a new line"}</span>
              </p>
            </div>
          </div>
        </section>

        <section className="contact section-wrap content-section" id="contact">
          <div className="contact-panel">
            <div className="contact-copy">
              <p className="eyebrow">Contact</p>
              <h2>Get in touch</h2>
              <p>For internship opportunities or questions about my projects, email me or connect on LinkedIn.</p>
              <a className="button button-primary" href={site.cv} download>Download CV ↓</a>
            </div>

            <div className="contact-list">
              <a href={`mailto:${site.email}`}>
                <span>Email</span>
                <strong>{site.email}</strong>
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer">
                <span>LinkedIn</span>
                <strong>View profile ↗</strong>
              </a>
              <a href={site.github} target="_blank" rel="noreferrer">
                <span>GitHub</span><strong>Portfolio repository ↗</strong>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer section-wrap">
        <div>
          <span className="brand-mark">SA</span>
          <p>
            <strong>Sheikh Suhel Ahmed</strong>
            <small>Data &amp; Business Analytics</small>
          </p>
        </div>
        <details className="privacy-note">
          <summary>Analytics privacy</summary>
          <p>When analytics is enabled, first-party cookies help count visits and returning browsers. They expire after 30 minutes and seven days of inactivity. This site honours Do Not Track and Global Privacy Control. Analytics excludes chat text.</p>
        </details>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  );
}
