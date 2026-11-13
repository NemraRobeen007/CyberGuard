
import React, { useState } from "react";
import "./App.css";

const initialHistory = [
  {
    id: 1,
    site: "example.com",
    date: "Demo Record",
    status: "Completed",
    risk: "Demo"
  },
  {
    id: 2,
    site: "mysite.test",
    date: "Demo Record",
    status: "Completed",
    risk: "Demo"
  }
];

function App() {
  const [page, setPage] = useState("Home");
  const [loggedIn, setLoggedIn] = useState(false);
  const [menu, setMenu] = useState(false);

  const [user, setUser] = useState("CyberGuard User");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [organization, setOrganization] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const [website, setWebsite] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [history, setHistory] = useState(initialHistory);

  const navigate = (nextPage) => {
    setPage(nextPage);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // DEMO LOGIN
 
const handleLogin = async (e) => {
  e.preventDefault();

  if (!email.trim() || !password.trim()) {
    alert("Please enter your email and password.");
    return;
  }

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.detail || "Login failed. Please try again.");
      return;
    }

    sessionStorage.setItem("cyberguard_token", data.access_token);

    setUser(email.split("@")[0]);
    setLoggedIn(true);
    setPassword("");
    navigate("Dashboard");

  } catch (error) {
    alert("Backend connection failed. Please check your server.");
  }
};


  // DEMO REGISTRATION
  
const handleRegister = async (e) => {
  e.preventDefault();

  if (
    !fullName.trim() ||
    !username.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !country ||
    !password ||
    !confirmPassword
  ) {
    alert("Please complete all required fields.");
    return;
  }

  if (password.length < 8) {
    alert("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match.");
    return;
  }

  if (!terms) {
    alert("Please accept the Terms and Conditions.");
    return;
  }

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName,
          username: username,
          email: email,
          phone: phone,
          country: country,
          password: password,
          organization: organization || "",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.detail || "Registration failed.");
      return;
    }

    alert("Account created successfully! Please login.");

    setPassword("");
    setConfirmPassword("");
    navigate("Login");

  } catch (error) {
    alert("Backend connection failed. Please check your server.");
  }
};


  const logout = () => {
    setLoggedIn(false);
    setEmail("");
    setPassword("");
    navigate("Home");
  };

  // DEMO WEBSITE SCANNER
 const handleScan = async (e) => {
  e.preventDefault();

  setScanMessage("");
  setScanResults(null);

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

    if (
      !parsed.hostname.includes(".") ||
      !["http:", "https:"].includes(parsed.protocol)
    ) {
      setScanMessage("Please enter a valid website address.");
      return;
    }

    address = parsed.href;

  } catch {
    setScanMessage("Please enter a valid website address.");
    return;
  }

  setScanning(true);
  setScanMessage("Real security scan is running...");

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/api/scanner/scan",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: address
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setScanMessage(data.detail || "Scan failed. Please try again.");
      return;
    }

    setScanResults(data);
    setScanMessage("Security scan completed successfully!");

  } catch (error) {
    setScanMessage(
      "Backend connection failed. Please check your server."
    );
  } finally {
    setScanning(false);
  }
};
     if (response.ok) {
  setHistory((old) => [
    {
      id: Date.now(),
      site: data.website,
      date: new Date().toLocaleString(),
      status: "Completed",
      risk: data.risk_level
    },
    ...old
  ]);
}

  const navItems = [
    "Dashboard",
    "Scanner",
    "History",
    "Reports",
    "Services",
    "Profile"
  ];

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">

        <button className="brand" onClick={() => navigate("Home")}>
          🛡 Cyber<span>Guard</span>
        </button>

        <button
          className="menu-toggle"
          onClick={() => setMenu(!menu)}
        >
          ☰
        </button>

        <nav className={menu ? "nav-links open" : "nav-links"}>
          <button onClick={() => navigate("Home")}>Home</button>
          <button onClick={() => navigate("Services")}>Services</button>
          <button onClick={() => navigate("About")}>About</button>
          <button onClick={() => navigate("Contact")}>Contact</button>

          {loggedIn && navItems.map((item) => (
            <button key={item} onClick={() => navigate(item)}>
              {item}
            </button>
          ))}
        </nav>

        <div className="nav-actions">
          {loggedIn ? (
            <>
              <button
                className="nav-login"
                onClick={() => navigate("Profile")}
              >
                {user}
              </button>

              <button className="nav-primary" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-login"
                onClick={() => navigate("Login")}
              >
                Login
              </button>

              <button
                className="nav-primary"
                onClick={() => navigate("Register")}
              >
                Get Started
              </button>
            </>
          )}
        </div>

      </header>

      <main>

        {/* HOME PAGE */}
        {page === "Home" && (
          <>
            <section className="hero">

              <div className="hero-copy">

                <div className="eyebrow">
                  <span className="pulse"></span>
                  YOUR DIGITAL SECURITY PARTNER
                </div>

                <h1>
                  Protect Your Digital World With
                  <span> CyberGuard</span>
                </h1>

                <p>
                  Understand website security, discover potential risks,
                  and improve your digital protection with one platform.
                </p>

                <div className="hero-actions">
                  <button
                    className="primary-btn"
                    onClick={() =>
                      navigate(loggedIn ? "Scanner" : "Register")
                    }
                  >
                    Start Security Scan →
                  </button>

                  <button
                    className="outline-btn"
                    onClick={() => navigate("About")}
                  >
                    Learn More
                  </button>
                </div>

                <div className="hero-points">
                  <span>✓ Security Awareness</span>
                  <span>✓ Easy to Use</span>
                  <span>✓ Clear Insights</span>
                </div>

              </div>

              <div className="hero-art">
                <div className="orbit orbit-a"></div>
                <div className="orbit orbit-b"></div>

                <div className="hero-shield">
                  <div className="big-shield">🛡️</div>
                  <h2>CyberGuard</h2>
                  <p>Digital Protection Center</p>

                  <div className="status-pill">
                    <span className="pulse"></span>
                    SYSTEM READY
                  </div>

                  <div className="mini-row">
                    <span>Security Tools</span>
                    <b>Active</b>
                  </div>

                  <div className="mini-row">
                    <span>Protection</span>
                    <b>Available</b>
                  </div>
                </div>
              </div>

            </section>

            <section className="stats-strip">
              <div>
                <strong>24/7</strong>
                <span>Security Awareness</span>
              </div>
              <div>
                <strong>HTTPS</strong>
                <span>Connection Checks</span>
              </div>
              <div>
                <strong>Smart</strong>
                <span>Security Insights</span>
              </div>
              <div>
                <strong>Simple</strong>
                <span>User Experience</span>
              </div>
            </section>

            <section className="section">
              <SectionTitle
                eyebrow="WHAT WE OFFER"
                title="Our Security Services"
                subtitle="Explore the cybersecurity tools and resources of CyberGuard."
              />

              <div className="service-grid">
                <Service icon="🌐" title="Website Security"
                  text="Review important website security configurations." />

                <Service icon="🔍" title="Vulnerability Detection"
                  text="Identify potential weaknesses through authorized testing." />

                <Service icon="📊" title="Security Reports"
                  text="Understand findings with organized reports." />

                <Service icon="🔐" title="Data Protection"
                  text="Learn how to protect sensitive information." />

                <Service icon="⚠️" title="Risk Analysis"
                  text="Understand security risks and their impact." />

                <Service icon="🎓" title="Cyber Awareness"
                  text="Learn about online threats and safe browsing." />
              </div>
            </section>

            <section className="contact-cta">
              <div className="eyebrow">GET STARTED</div>
              <h2>Make Your Digital Security a Priority</h2>
              <p>Start exploring cybersecurity with CyberGuard.</p>

              <button
                className="primary-btn"
                onClick={() => navigate("Register")}
              >
                Create Account →
              </button>
            </section>
          </>
        )}

        {/* LOGIN PAGE */}
        {page === "Login" && (
          <AuthPage
            title="Welcome Back"
            subtitle="Login to access your CyberGuard dashboard."
            buttonText="Login"
            onSubmit={handleLogin}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            switchText="Don't have an account?"
            switchLabel="Create Account"
            onSwitch={() => navigate("Register")}
          />
        )}

        {/* REGISTER PAGE */}
        {page === "Register" && (
          <section className="auth-area">

            <form className="auth-card register-card" onSubmit={handleRegister}>

              <div className="auth-icon">🛡️</div>

              <div className="eyebrow">CYBERGUARD ACCOUNT</div>

              <h1>Create Your Account</h1>

              <p>Join CyberGuard and protect your digital world.</p>

              <div className="form-grid">

                <div>
                  <label>Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Username *</label>
                  <input
                    type="text"
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Email Address *</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Phone Number *</label>
                  <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Country *</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  >
                    <option value="">Select Country</option>
                    <option value="Pakistan">Pakistan</option>
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label>Organization / Company</label>
                  <input
                    type="text"
                    placeholder="Optional"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </div>

                <div>
                  <label>Password *</label>
                  <input
                    type="password"
                    placeholder="Minimum 8 characters"
                    minLength="8"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>

              </div>

              <label className="terms-label">
                <input
                  type="checkbox"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                />
                I agree to the Terms and Conditions.
              </label>

              <button
                className="primary-btn auth-submit"
                type="submit"
              >
                Create Account →
              </button>

              <div className="auth-switch">
                Already have an account?
                <button
                  type="button"
                  onClick={() => navigate("Login")}
                >
                  Login
                </button>
              </div>

              <small>
                Demo registration only. Account details are not yet saved
                to MongoDB.
              </small>

            </form>
          </section>
        )}

        {/* DASHBOARD */}
        {page === "Dashboard" && (
          <section className="workspace">

            <div className="page-heading">
              <div>
                <div className="eyebrow">CYBERGUARD WORKSPACE</div>
                <h1>Welcome, {user}!</h1>
                <p>Monitor your website security activity.</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => navigate("Scanner")}
              >
                + New Scan
              </button>
            </div>

            <div className="dashboard-layout">

              <aside className="dashboard-sidebar">
                <h3>MAIN MENU</h3>

                {navItems.map((item) => (
                  <button
                    key={item}
                    className={page === item ? "side-active" : ""}
                    onClick={() => navigate(item)}
                  >
                    {getIcon(item)} {item}
                  </button>
                ))}

                <button onClick={logout}>↪ Logout</button>
              </aside>

              <div className="dashboard-content">

                <div className="dashboard-welcome">
                  <div>
                    <h2>Security Overview</h2>
                    <p>Here is your account activity at a glance.</p>
                  </div>
                  <span className="online-status">● Demo Mode</span>
                </div>

                <div className="dashboard-cards">
                  <Metric icon="🌐" label="Total Scans"
                    value={history.length} />

                  <Metric icon="🛡️" label="Secure Websites"
                    value="—" />

                  <Metric icon="⚠️" label="Vulnerabilities"
                    value="—" />

                  <Metric icon="📄" label="Reports"
                    value="0" />
                </div>

                <div className="dashboard-panels">

                  <div className="panel security-score">
                    <h2>Security Score</h2>
                    <div className="score-circle">
                      <span>--</span>
                    </div>
                    <p>Complete a real scan to calculate your score.</p>
                  </div>

                  <div className="panel">
                    <div className="panel-heading">
                      <h2>Quick Actions</h2>
                    </div>

                    <div className="quick-grid">
                      <button onClick={() => navigate("Scanner")}>
                        <b>🔍 Website Scanner</b>
                        <span>Check a website</span>
                      </button>

                      <button onClick={() => navigate("History")}>
                        <b>🕘 Scan History</b>
                        <span>Review scan activity</span>
                      </button>

                      <button onClick={() => navigate("Reports")}>
                        <b>📊 Reports</b>
                        <span>View reports</span>
                      </button>

                      <button onClick={() => navigate("Profile")}>
                        <b>👤 My Profile</b>
                        <span>Account information</span>
                      </button>
                    </div>
                  </div>

                </div>

                <HistoryTable history={history.slice(0, 5)} />

              </div>
            </div>
          </section>
        )}

        {/* SCANNER */}
        {page === "Scanner" && (
          <section className="workspace narrow-workspace">

            <div className="page-heading centered-heading">
              <div>
                <div className="eyebrow">SECURITY TOOL</div>
                <h1>Website Scanner</h1>
                <p>Enter a domain you own or are authorized to test.</p>
              </div>
            </div>

            <div className="panel scanner-panel">
              <div className="scanner-emblem">⌕</div>
              <h2>Website Security Check</h2>

              <p>
                Scan your authorized website to check its basic security configuration.
              </p>

              <form className="scan-form" onSubmit={handleScan}>
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="Enter domain (example.com)"
                />

                <button
                  className="primary-btn"
                  type="submit"
                  disabled={scanning}
                >
                  {scanning ? "Checking..." : "Start Demo Scan →"}
                </button>
              </form>

              {scanMessage && (
                <div className="notice">{scanMessage}</div>
              )}
              {scanResults && (
  <div className="panel scan-results">
    <h2>Security Scan Results</h2>

    <h3>
      Risk Level: {scanResults.risk_level}
    </h3>

    <p>
      Website: {scanResults.website}
    </p>

    <p>
      HTTPS Enabled: {scanResults.https_enabled ? "Yes" : "No"}
    </p>

    <p>
      SSL Certificate: {
        scanResults.ssl_valid === true
          ? "Valid"
          : scanResults.ssl_valid === false
          ? "Invalid"
          : "Not checked"
      }
    </p>

    <p>
      HTTP to HTTPS Redirect: {
        scanResults.http_to_https_redirect ? "Yes" : "No"
      }
    </p>

    <h3>Security Headers</h3>

    {Object.entries(scanResults.security_headers).map(
      ([header, present]) => (
        <p key={header}>
          {header}: {present ? "Present" : "Missing"}
        </p>
      )
    )}

    <h3>Recommendations</h3>

    {scanResults.recommendations.length > 0 ? (
      <ul>
        {scanResults.recommendations.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    ) : (
      <p>No recommendations at this time.</p>
    )}
  </div>
)}

              <div className="safety-note">
                ⚠ Only test websites you own or have permission to assess.
              </div>
            </div>
          </section>
        )}

        {/* HISTORY */}
        {page === "History" && (
          <section className="workspace">
            <div className="page-heading">
              <div>
                <div className="eyebrow">YOUR ACTIVITY</div>
                <h1>Scan History</h1>
                <p>Review your previous demo scan requests.</p>
              </div>

              <button
                className="primary-btn"
                onClick={() => navigate("Scanner")}
              >
                + New Scan
              </button>
            </div>

            <HistoryTable history={history} />
          </section>
        )}

        {/* REPORTS */}
        {page === "Reports" && (
          <section className="workspace">
            <div className="page-heading">
              <div>
                <div className="eyebrow">SECURITY DOCUMENTATION</div>
                <h1>Security Reports</h1>
                <p>Reports will be available after scanner integration.</p>
              </div>
            </div>

            <div className="report-card">
              <div className="report-icon">📄</div>
              <h2>No Real Reports Available Yet</h2>
              <p>
                Connect the security scanner to generate downloadable
                PDF reports.
              </p>
              <button
                className="primary-btn"
                onClick={() => navigate("Scanner")}
              >
                Go to Scanner
              </button>
            </div>
          </section>
        )}

        {/* SERVICES */}
        {page === "Services" && (
          <section className="section">
            <SectionTitle
              eyebrow="CYBERGUARD TOOLS"
              title="Security Services"
              subtitle="Explore our cybersecurity services."
            />

            <div className="service-grid">
              <Service icon="🌐" title="Website Security"
                text="Review website security configurations." />
              <Service icon="🔍" title="Vulnerability Detection"
                text="Identify potential weaknesses." />
              <Service icon="📊" title="Security Reports"
                text="Understand security findings." />
              <Service icon="🔐" title="Data Protection"
                text="Protect sensitive information." />
              <Service icon="⚠️" title="Risk Analysis"
                text="Understand website risks." />
              <Service icon="🎓" title="Cyber Awareness"
                text="Learn safe online practices." />
            </div>
          </section>
        )}

        {/* PROFILE */}
        {page === "Profile" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading">
              <div>
                <div className="eyebrow">ACCOUNT SETTINGS</div>
                <h1>My Profile</h1>
                <p>Your demo account information.</p>
              </div>
            </div>

            <div className="panel about-panel">
              <div className="about-logo">👤</div>
              <h2>{user}</h2>
              <p>Email: {email || "Not connected"}</p>
              <p>Account Type: Demo Account</p>
              <button className="primary-btn" onClick={logout}>
                Logout
              </button>
            </div>
          </section>
        )}

        {/* ABOUT */}
        {page === "About" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading centered-heading">
              <div>
                <div className="eyebrow">ABOUT US</div>
                <h1>About CyberGuard</h1>
                <p>Think Security. Stay Safe. Be Cyber Smart.</p>
              </div>
            </div>

            <div className="panel about-panel">
              <div className="about-logo">🛡️</div>
              <h2>Our Project</h2>

              <p>
                CyberGuard is a cybersecurity platform designed to
                help users understand website security through
                authorized checks and educational resources.
              </p>

              <h3>Our Objectives</h3>

              <ul className="check-list">
                <li>✓ Promote website security awareness</li>
                <li>✓ Identify common security issues</li>
                <li>✓ Provide security recommendations</li>
                <li>✓ Encourage responsible testing</li>
              </ul>
            </div>
          </section>
        )}

        {/* CONTACT */}
        {page === "Contact" && (
          <section className="workspace narrow-workspace">
            <div className="page-heading centered-heading">
              <div>
                <div className="eyebrow">GET IN TOUCH</div>
                <h1>Contact</h1>
                <p>CyberGuard project information.</p>
              </div>
            </div>

            <div className="panel about-panel">
              <h2>Have a Question?</h2>
              <p>
                This is a project demonstration. A contact form
                can be connected to the backend later.
              </p>
              <button
                className="primary-btn"
                onClick={() => navigate("Home")}
              >
                Back to Home
              </button>
            </div>
          </section>
        )}

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <button className="brand" onClick={() => navigate("Home")}>
          🛡 Cyber<span>Guard</span>
        </button>

        <p>© 2026 CyberGuard. All rights reserved.</p>
        <p>Think Security. Stay Safe.</p>
      </footer>

    </div>
  );
}

// ICONS
function getIcon(item) {
  const icons = {
    Dashboard: "▦",
    Scanner: "⌕",
    History: "◷",
    Reports: "▤",
    Services: "◇",
    Profile: "◎"
  };

  return icons[item] || "•";
}

// SECTION TITLE
function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <div className="section-title">
      <div className="eyebrow">{eyebrow}</div>
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

// SERVICE CARD
function Service({ icon, title, text }) {
  return (
    <article className="service-card">
      <div className="service-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

// DASHBOARD METRIC
function Metric({ icon, label, value }) {
  return (
    <div className="metric-card">
      <span>{icon}</span>
      <p>{label}</p>
      <strong>{value}</strong>
    </div>
  );
}

// LOGIN FORM
function AuthPage({
  title,
  subtitle,
  buttonText,
  onSubmit,
  email,
  setEmail,
  password,
  setPassword,
  switchText,
  switchLabel,
  onSwitch
}) {
  return (
    <section className="auth-area">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="auth-icon">🛡️</div>

        <div className="eyebrow">CYBERGUARD ACCOUNT</div>

        <h1>{title}</h1>
        <p>{subtitle}</p>

        <label>Email Address</label>
        <input
          type="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label>Password</label>
        <input
          type="password"
          required
          minLength="8"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="primary-btn auth-submit" type="submit">
          {buttonText} →
        </button>

        <div className="auth-switch">
          {switchText}
          <button type="button" onClick={onSwitch}>
            {switchLabel}
          </button>
        </div>

        <small>Demo login. Backend authentication is not connected yet.</small>
      </form>
    </section>
  );
}

// HISTORY TABLE
function HistoryTable({ history }) {
  return (
    <div className="panel history-panel">
      <div className="panel-heading">
        <h2>Recent Scan Activity</h2>
        <span>Demo records</span>
      </div>

      {history.length === 0 ? (
        <p className="empty-state">No scan activity yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Website</th>
                <th>Date</th>
                <th>Status</th>
                <th>Risk</th>
              </tr>
            </thead>

            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>{item.site}</td>
                  <td>{item.date}</td>
                  <td>
                    <span className="table-status">{item.status}</span>
                  </td>
                  <td>{item.risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
