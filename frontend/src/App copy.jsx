
import React, { useState } from "react";
import "./App.css";

const initialHistory = [
  { id: 1, site: "example.com", date: "Demo record", status: "Completed", risk: "Demo" },
  { id: 2, site: "mysite.test", date: "Demo record", status: "Completed", risk: "Demo" },
];

function App() {
  const [page, setPage] = useState("Home");
  const [menu, setMenu] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [user, setUser] = useState("CyberGuard User");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [website, setWebsite] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [history, setHistory] = useState(initialHistory);

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuth = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      alert("Please enter your email and password.");
      return;
    }
    setUser(email.split("@")[0] || "CyberGuard User");
    setLoggedIn(true);
    setPassword("");
    navigate("Dashboard");
  };

  const logout = () => {
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    navigate("Home");
  };

  const handleScan = (e) => {
    e.preventDefault();
    setScanMessage("");

    if (!website.trim()) {
      setScanMessage("Please enter a website address.");
      return;
    }

    let address = website.trim();
    if (!/^https?:\/\//i.test(address)) {
      address = "https://" + address;
    }

    try {
      const parsed = new URL(address);
      if (!parsed.hostname.includes(".")) {
        setScanMessage("Please enter a valid domain, such as example.com.");
        return;
      }
      address = parsed.hostname;
    } catch {
      setScanMessage("Please enter a valid website address.");
      return;
    }

    setScanning(true);
    setScanMessage("Demo scan is running...");

    setTimeout(() => {
      setScanning(false);
      setScanMessage(
        "Demo completed. No real security checks were performed. Connect the backend scanner to get actual results."
      );
      setHistory((old) => [
        {
          id: Date.now(),
          site: address,
          date: new Date().toLocaleString(),
          status: "Demo only",
          risk: "Not tested",
        },
        ...old,
      ]);
    }, 1300);
  };

  const navItems = ["Home", "Services", "About", "Contact"];

  return (
    <div className="app">
      <header className="navbar">
        <button className="brand" onClick={() => navigate("Home")}>
          <span className="brand-icon">🛡</span>
          Cyber<span>Guard</span>
        </button>

        <button className="menu-toggle" onClick={() => setMenu(!menu)}>
          ☰
        </button>

        <nav className={menu ? "nav-links open" : "nav-links"}>
          {navItems.map((item) => (
            <button key={item} onClick={() => navigate(item)}>
              {item}
            </button>
          ))}
          {loggedIn && (
            <>
              <button onClick={() => navigate("Dashboard")}>Dashboard</button>
              <button onClick={() => navigate("Scanner")}>Scanner</button>
              <button onClick={() => navigate("History")}>History</button>
              <button onClick={() => navigate("Reports")}>Reports</button>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {loggedIn ? (
            <>
              <button className="nav-login" onClick={() => navigate("Dashboard")}>
                {user}
              </button>
              <button className="nav-primary" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <button className="nav-login" onClick={() => navigate("Login")}>Login</button>
              <button className="nav-primary" onClick={() => navigate("Register")}>
                Get Started
              </button>
            </>
          )}
        </div>
      </header>

      <main>
        {page === "Home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span className="pulse"></span> YOUR DIGITAL SECURITY PARTNER</div>
                <h1>Protect Your Digital World With <span>CyberGuard</span></h1>
                <p>
                  Understand website security, discover potential risks, and
                  learn how to protect your digital assets with one simple platform.
                </p>
                <div className="hero-actions">
                  <button className="primary-btn" onClick={() => navigate(loggedIn ? "Scanner" : "Register")}>
                    Start Security Scan <span>→</span>
                  </button>
                  <button className="outline-btn" onClick={() => navigate("About")}>
                    Learn More
                  </button>
                </div>
                <div className="hero-points">
                  <span>✓ Security awareness</span>
                  <span>✓ Easy to use</span>
                  <span>✓ Clear insights</span>
                </div>
              </div>

              <div className="hero-art">
                <div className="orbit orbit-a"></div>
                <div className="orbit orbit-b"></div>
                <div className="hero-shield">
                  <div className="big-shield">🛡️</div>
                  <h2>CyberGuard</h2>
                  <p>Digital Protection Center</p>
                  <div className="status-pill"><span className="pulse"></span> INTERFACE READY</div>
                  <div className="mini-row"><span>Security awareness</span><b>Active</b></div>
                  <div className="mini-row"><span>Protection tools</span><b>Available</b></div>
                </div>
              </div>
            </section>

            <section className="stats-strip">
              <div><strong>24/7</strong><span>Security Awareness</span></div>
              <div><strong>HTTPS</strong><span>Connection Checks</span></div>
              <div><strong>Smart</strong><span>Security Insights</span></div>
              <div><strong>Simple</strong><span>User Experience</span></div>
            </section>

            <section className="section" id="services">
              <SectionTitle eyebrow="WHAT WE OFFER" title="Our Security Services"
                subtitle="Tools and learning resources planned for the CyberGuard platform." />
              <div className="service-grid">
                <Service icon="🌐" title="Website Security" text="Review important website security configurations and HTTPS connections." />
                <Service icon="🔍" title="Vulnerability Detection" text="Identify potential weaknesses through authorized security testing." />
                <Service icon="📊" title="Security Reports" text="Understand findings with organized reports and recommendations." />
                <Service icon="🔐" title="Data Protection" text="Learn how secure configurations help protect sensitive information." />
                <Service icon="⚠️" title="Risk Analysis" text="Understand security risks and their possible impact on websites." />
                <Service icon="🎓" title="Cyber Awareness" text="Learn about online threats, safe browsing, and security practices." />
              </div>
            </section>

            <section className="feature-band">
              <div>
                <div className="eyebrow">WHY CYBERGUARD?</div>
                <h2>Security Made Simple</h2>
                <p>
                  CyberGuard aims to make website security easier to understand.
                  Users can review findings, explore security concepts, and learn
                  practical ways to improve protection.
                </p>
                <ul className="check-list">
                  <li>✓ Simple and user-friendly interface</li>
                  <li>✓ Clear security recommendations</li>
                  <li>✓ Organized scan history</li>
                  <li>✓ Cybersecurity awareness resources</li>
                </ul>
              </div>
              <div className="feature-visual">
                <div>🔒</div>
                <h3>Think Security</h3>
                <p>Stay Safe. Be Cyber Smart.</p>
              </div>
            </section>

            <section className="section about-preview">
              <SectionTitle eyebrow="ABOUT THE PROJECT" title="What is CyberGuard?"
                subtitle="A cybersecurity platform concept for website security awareness and authorized security checks." />
              <button className="primary-btn" onClick={() => navigate("About")}>Explore Project →</button>
            </section>

            <section className="contact-cta">
              <div className="eyebrow">GET STARTED</div>
              <h2>Make Your Digital Security a Priority</h2>
              <p>Start exploring cybersecurity with CyberGuard.</p>
              <button className="primary-btn" onClick={() => navigate("Register")}>Create Account →</button>
            </section>
          </>
        )}

        {page === "Login" && (
          <AuthPage title="Welcome Back" subtitle="Login to access your CyberGuard dashboard."
            buttonText="Login" onSubmit={handleAuth} email={email} setEmail={setEmail}
            password={password} setPassword={setPassword} switchText="Don't have an account?"
            switchLabel="Register" onSwitch={() => navigate("Register")} />
        )}

        {page === "Register" && (
          <AuthPage title="Create Your Account" subtitle="Join CyberGuard and explore website security."
            buttonText="Create Account" onSubmit={handleAuth} email={email} setEmail={setEmail}
            password={password} setPassword={setPassword} switchText="Already have an account?"
            switchLabel="Login" onSwitch={() => navigate("Login")} />
        )}

        {page === "Dashboard" && (
          <section className="workspace">
            <div className="page-heading">
              <div><div className="eyebrow">USER WORKSPACE</div><h1>Welcome, {user}!</h1>
                <p>Here is an overview of your CyberGuard demo workspace.</p></div>
              <button className="primary-btn" onClick={() => navigate("Scanner")}>＋ New Scan</button>
            </div>
            <div className="dashboard-cards">
              <Metric icon="🌐" label="Scans in history" value={history.length} />
              <Metric icon="🛡️" label="Security status" value="Not tested" />
              <Metric icon="📄" label="Reports" value="0" />
              <Metric icon="⚙️" label="Account" value="Demo" />
            </div>
            <div className="panel">
              <div className="panel-heading"><h2>Quick Actions</h2><span>Choose a tool</span></div>
              <div className="quick-grid">
                <button onClick={() => navigate("Scanner")}><b>🔍 Website Scanner</b><span>Try the scanner demo</span></button>
                <button onClick={() => navigate("History")}><b>🕘 Scan History</b><span>View previous demo requests</span></button>
                <button onClick={() => navigate("Reports")}><b>📊 Security Reports</b><span>View report information</span></button>
                <button onClick={() => navigate("Services")}><b>🛡️ Security Services</b><span>Explore platform features</span></button>
              </div>
            </div>
            <HistoryTable history={history.slice(0, 5)} />
          </section>
        )}

        {page === "Scanner" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading centered-heading">
              <div><div className="eyebrow">SECURITY TOOL</div><h1>Website Scanner</h1>
                <p>Enter a domain you own or are authorized to test.</p></div>
            </div>
            <div className="panel scanner-panel">
              <div className="scanner-emblem">⌕</div>
              <h2>Website Security Check</h2>
              <p>This is a frontend demonstration. It does not perform a real security scan.</p>
              <form className="scan-form" onSubmit={handleScan}>
                <input value={website} onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Enter domain (example.com)" aria-label="Website domain" />
                <button className="primary-btn" type="submit" disabled={scanning}>
                  {scanning ? "Checking..." : "Start Demo Scan →"}
                </button>
              </form>
              {scanMessage && <div className="notice" role="status">{scanMessage}</div>}
              <div className="safety-note">⚠ Only test websites you own or have explicit permission to assess.</div>
            </div>
          </section>
        )}

        {page === "History" && (
          <section className="workspace">
            <div className="page-heading"><div><div className="eyebrow">YOUR ACTIVITY</div>
              <h1>Scan History</h1><p>Review website scan demo requests made in this session.</p></div>
              <button className="primary-btn" onClick={() => navigate("Scanner")}>＋ New Scan</button></div>
            <HistoryTable history={history} />
          </section>
        )}

        {page === "Reports" && (
          <section className="workspace">
            <div className="page-heading"><div><div className="eyebrow">SECURITY DOCUMENTATION</div>
              <h1>Security Reports</h1><p>Report generation will be available after backend integration.</p></div></div>
            <div className="report-card">
              <div className="report-icon">📄</div>
              <h2>No real reports available yet</h2>
              <p>Connect the security scanner and report-generation backend to create downloadable PDF reports.</p>
              <button className="primary-btn" onClick={() => navigate("Scanner")}>Go to Scanner</button>
            </div>
          </section>
        )}

        {page === "Services" && (
          <section className="section">
            <SectionTitle eyebrow="CYBERGUARD TOOLS" title="Security Services"
              subtitle="Explore the tools and resources planned for this platform." />
            <div className="service-grid">
              <Service icon="🌐" title="Website Security" text="Review website configuration and secure connection settings." />
              <Service icon="🔍" title="Vulnerability Detection" text="Discover weaknesses through authorized security testing." />
              <Service icon="📊" title="Security Reports" text="Summarize findings and recommendations in reports." />
              <Service icon="🔐" title="Data Protection" text="Learn how to protect information and accounts." />
              <Service icon="⚠️" title="Risk Analysis" text="Understand possible risks and their severity." />
              <Service icon="🎓" title="Cyber Awareness" text="Learn safer online habits and security fundamentals." />
            </div>
          </section>
        )}

        {page === "About" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading centered-heading"><div><div className="eyebrow">ABOUT US</div>
              <h1>About CyberGuard</h1><p>Think Security. Stay Safe. Be Cyber Smart.</p></div></div>
            <div className="panel about-panel">
              <div className="about-logo">🛡️</div>
              <h2>Our Project</h2>
              <p>
                CyberGuard is a cybersecurity platform concept designed to help
                users understand website security. It aims to provide authorized
                website checks, vulnerability information, security recommendations,
                and educational resources in one place.
              </p>
              <h3>Our Objectives</h3>
              <ul className="check-list">
                <li>✓ Promote website security awareness</li>
                <li>✓ Help users understand common security issues</li>
                <li>✓ Provide clear security recommendations</li>
                <li>✓ Encourage responsible and authorized testing</li>
              </ul>
            </div>
          </section>
        )}

        {page === "Contact" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading centered-heading"><div><div className="eyebrow">GET IN TOUCH</div>
              <h1>Contact</h1><p>CyberGuard project information.</p></div></div>
            <div className="panel about-panel">
              <h2>Have a question?</h2>
              <p>This is a project frontend demonstration. A real contact form can be connected to a backend later.</p>
              <button className="primary-btn" onClick={() => navigate("Home")}>Back to Home</button>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <button className="brand" onClick={() => navigate("Home")}>🛡 Cyber<span>Guard</span></button>
        <p>© 2026 CyberGuard. All rights reserved.</p>
        <p>Think Security. Stay Safe.</p>
      </footer>
    </div>
  );
}

function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <div className="section-title">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function Service({ icon, title, text }) {
  return <article className="service-card">
    <div className="service-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{text}</p>
  </article>;
}

function Metric({ icon, label, value }) {
  return <div className="metric-card">
    <span>{icon}</span><p>{label}</p><strong>{value}</strong>
  </div>;
}

function AuthPage({ title, subtitle, buttonText, onSubmit, email, setEmail,
  password, setPassword, switchText, switchLabel, onSwitch }) {
  return (
    <section className="auth-area">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="auth-icon">🛡️</div>
        <div className="eyebrow">CYBERGUARD ACCOUNT</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <label>Email Address</label>
        <input type="email" required placeholder="you@example.com"
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <label>Password</label>
        <input type="password" required minLength="4" placeholder="Enter password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="primary-btn auth-submit" type="submit">{buttonText} →</button>
        <div className="auth-switch">{switchText} <button type="button" onClick={onSwitch}>{switchLabel}</button></div>
        <small>Demo only: account details are not saved to a database.</small>
      </form>
    </section>
  );
}

function HistoryTable({ history }) {
  return (
    <div className="panel history-panel">
      <div className="panel-heading"><h2>Recent Scan Activity</h2><span>Demo records</span></div>
      {history.length === 0 ? <p className="empty-state">No scan activity yet. Try the scanner.</p> :
        <div className="table-wrap">
          <table>
            <thead><tr><th>Website</th><th>Date</th><th>Status</th><th>Risk</th></tr></thead>
            <tbody>{history.map((item) => (
              <tr key={item.id}>
                <td>{item.site}</td><td>{item.date}</td><td><span className="table-status">{item.status}</span></td><td>{item.risk}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
    </div>
  );
}

export default App;
