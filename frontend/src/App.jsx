

import React, { useEffect, useState } from "react";

import "./App.css";



const API_BASE = "http://127.0.0.1:8000";


function App() {

   const [page, setPage] = useState("Home");

   const [menu, setMenu] = useState(false);

   const [loggedIn, setLoggedIn] = useState(() => Boolean(sessionStorage.getItem("token")));

   const [user, setUser] = useState("CyberGuard User");

   const [email, setEmail] = useState("");

   const [password, setPassword] = useState("");

   const [website, setWebsite] = useState("");

   const [scanning, setScanning] = useState(false);

   const [scanMessage, setScanMessage] = useState("");

   const [history, setHistory] = useState([]);
   const [historyLoading, setHistoryLoading] = useState(false);
   const [reports, setReports] = useState({
      total_scans: 0,
      risk_summary: { high: 0, medium: 0, low: 0 },
      https_enabled: 0,
      ssl_valid: 0,
      ssl_invalid: 0
   });
   const [reportsLoading, setReportsLoading] = useState(false);
   const [dataError, setDataError] = useState("");



   const fetchHistory = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;
      setHistoryLoading(true);
      try {
         const response = await fetch(`${API_BASE}/api/history`, {
            headers: { Authorization: `Bearer ${token}` }
         });
         const data = await response.json();
         if (response.status === 401) {
            sessionStorage.removeItem("token");
            setLoggedIn(false);
            setPage("Login");
            throw new Error("Session expired. Please login again.");
         }
         if (!response.ok) throw new Error(data.detail || "Could not load scan history.");
         setHistory((data.history || []).map((scan) => ({
            id: scan.scan_id,
            site: scan.website,
            date: scan.created_at ? new Date(scan.created_at).toLocaleString() : "Date unavailable",
            status: "Completed",
            risk: scan.risk_level || "Unknown"
         })));
         setDataError("");
      } catch (error) {
         setDataError(error.message || "Could not load scan history.");
      } finally {
         setHistoryLoading(false);
      }
   };

   const fetchReports = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;
      setReportsLoading(true);
      try {
         const response = await fetch(`${API_BASE}/api/reports`, {
            headers: { Authorization: `Bearer ${token}` }
         });
         const data = await response.json();
         if (response.status === 401) {
            sessionStorage.removeItem("token");
            setLoggedIn(false);
            setPage("Login");
            throw new Error("Session expired. Please login again.");
         }
         if (!response.ok) throw new Error(data.detail || "Could not load reports.");
         setReports(data);
         setDataError("");
      } catch (error) {
         setDataError(error.message || "Could not load reports.");
      } finally {
         setReportsLoading(false);
      }
   };

   useEffect(() => {
      if (loggedIn) {
         fetchHistory();
         fetchReports();
      } else {
         setHistory([]);
         setReports({
            total_scans: 0,
            risk_summary: { high: 0, medium: 0, low: 0 },
            https_enabled: 0,
            ssl_valid: 0,
            ssl_invalid: 0
         });
      }
   }, [loggedIn]);

   const navigate = (nextPage) => {

   const protectedPages = [

      "Dashboard",

      "Scanner",

      "History",

      "Reports",

      "Services"

   ];



   if (protectedPages.includes(nextPage) && !loggedIn) {

      alert("Please login first to access this page.");

      setPage("Login");

   } else {

      setPage(nextPage);

   }



   setMenu(false);

   window.scrollTo({ top: 0, behavior: "smooth" });

};







const handleAuth = async (e, formData = {}) => {

   e.preventDefault();



   const isLogin = formData.isLogin === true;



   if (!email.trim() || !password.trim()) {

      alert("Please enter your email and password.");

      return;

   }



   if (!isLogin) {

      if (

         !formData.firstName ||

         !formData.secondName ||

         !formData.country ||

         !formData.countryCode ||

         !formData.phone

      ) {

         alert("Please fill in all registration fields.");

         return;

      }

   }



   try {

      const endpoint = isLogin

         ? `${API_BASE}/api/auth/login`

         : `${API_BASE}/api/auth/register`;



      const requestData = isLogin

         ? {

               email: email.trim(),

               password: password

            }

         : {

               first_name: formData.firstName,

               second_name: formData.secondName,

               email: email.trim(),

               country: formData.country,

               country_code: formData.countryCode,

               phone: formData.phone,

               password: password

            };



      const response = await fetch(endpoint, {

         method: "POST",

         headers: {

            "Content-Type": "application/json"

         },

         body: JSON.stringify(requestData)

      });



      const data = await response.json();



      if (!response.ok) {

         throw new Error(data.detail || "Authentication failed.");

      }



      if (isLogin) {

         sessionStorage.setItem("token", data.access_token);



         setUser(data.user.full_name);

         setEmail(data.user.email);

         setLoggedIn(true);

         setPassword("");

         setPage("Dashboard");



      } else {

         alert("Account created successfully! Please login.");



         setEmail("");

         setPassword("");

         navigate("Login");

      }



   } catch (error) {

      alert(error.message || "Unable to connect to server.");

   }

};



   const logout = () => {

   sessionStorage.removeItem("token");



   setLoggedIn(false);

   setEmail("");

   setPassword("");

   setUser("CyberGuard User");



   navigate("Home");

};



const handleScan = async (e) => {

   e.preventDefault();

   setScanMessage("");



   if (!website.trim()) {

      setScanMessage("Please enter a website address.");

      return;

   }



   const token = sessionStorage.getItem("token");



   if (!token) {

      alert("Please login first.");

      setLoggedIn(false);

      navigate("Login");

      return;

   }



   let address = website.trim();



   if (!/^https?:\/\//i.test(address)) {

      address = "https://" + address;

   }



   try {

      const parsed = new URL(address);



      if (!parsed.hostname.includes(".")) {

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

         `${API_BASE}/api/scanner/scan`,

         {

            method: "POST",

            headers: {

               "Content-Type": "application/json",

               "Authorization": `Bearer ${token}`

            },

            body: JSON.stringify({ url: address })

         }

      );



      const data = await response.json();



      if (!response.ok) {

         if (response.status === 401) {

            sessionStorage.removeItem("token");

            setLoggedIn(false);

            navigate("Login");

         }



         throw new Error(data.detail || "Scan failed.");

      }



      setScanMessage(

         `Scan completed! Website: ${data.website} | Risk Level: ${data.risk_level}`

      );
      await fetchHistory();
      await fetchReports();



   } catch (error) {

      setScanMessage(error.message || "Unable to connect to scanner.");

   } finally {

      setScanning(false);

   }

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

                        <p>Here is an overview of your CyberGuard workspace.</p>

                        <p><strong>Full Name:</strong> {user}</p>

                        <p><strong>Email Address:</strong> {email}</p> </div>

                     <button className="primary-btn" onClick={() => navigate("Scanner")}>＋ New Scan</button>

                  </div>

                  <div className="dashboard-cards">

                     <Metric icon="🌐" label="Total scans" value={reports.total_scans} />

                     <Metric icon="🛡️" label="High risk scans" value={reports.risk_summary?.high ?? 0} />

                     <Metric icon="📄" label="HTTPS enabled" value={reports.https_enabled} />

                     <Metric icon="⚙️" label="SSL valid" value={reports.ssl_valid} />

                  </div>

                  <div className="panel">

                     <div className="panel-heading"><h2>Quick Actions</h2><span>Choose a tool</span></div>

                     <div className="quick-grid">

                        <button onClick={() => navigate("Scanner")}><b>🔍 Website Scanner</b><span>Scan an authorized website</span></button>

                        <button onClick={() => navigate("History")}><b>🕘 Scan History</b><span>View your saved scan history</span></button>

                        <button onClick={() => navigate("Reports")}><b>📊 Security Reports</b><span>View your scan statistics</span></button>

                        <button onClick={() => navigate("Services")}><b>🛡️ Security Services</b><span>Explore platform features</span></button>

                     </div>

                  </div>

                  {dataError && <div className="notice" role="alert">{dataError}</div>}{historyLoading ? <p className="empty-state">Loading recent activity...</p> : <HistoryTable history={history.slice(0, 5)} />}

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

                     <p>Run a real configuration check for a website you own or are authorized to test.</p>

                     <form className="scan-form" onSubmit={handleScan}>

                        <input value={website} onChange={(e) => setWebsite(e.target.value)}

                           placeholder="Enter domain (example.com)" aria-label="Website domain" />

                        <button className="primary-btn" type="submit" disabled={scanning}>

                           {scanning ? "Scanning..." : "Start Security Scan →"}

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

                     <h1>Scan History</h1><p>Review your saved website scans from the database.</p></div>

                     <button className="primary-btn" onClick={() => navigate("Scanner")}>＋ New Scan</button></div>

                  {dataError && <div className="notice" role="alert">{dataError}</div>}
                  {historyLoading ? <p className="empty-state">Loading scan history...</p> : <HistoryTable history={history} />}

               </section>

            )}



            {page === "Reports" && (

               <section className="workspace">

                  <div className="page-heading">
                     <div><div className="eyebrow">SECURITY DOCUMENTATION</div>
                        <h1>Security Reports</h1><p>Summary of your saved website security scans.</p>
                     </div>
                     <button className="outline-btn" onClick={fetchReports} disabled={reportsLoading}>
                        {reportsLoading ? "Refreshing..." : "↻ Refresh Reports"}
                     </button>
                  </div>
                  {dataError && <div className="notice" role="alert">{dataError}</div>}
                  {reportsLoading ? <p className="empty-state">Loading reports...</p> : (
                     <div className="dashboard-cards">
                        <Metric icon="📊" label="Total scans" value={reports.total_scans} />
                        <Metric icon="🔴" label="High risk" value={reports.risk_summary?.high ?? 0} />
                        <Metric icon="🟠" label="Medium risk" value={reports.risk_summary?.medium ?? 0} />
                        <Metric icon="🟢" label="Low risk" value={reports.risk_summary?.low ?? 0} />
                        <Metric icon="🔒" label="HTTPS enabled" value={reports.https_enabled} />
                        <Metric icon="✅" label="Valid SSL" value={reports.ssl_valid} />
                        <Metric icon="⚠️" label="Invalid SSL" value={reports.ssl_invalid} />
                     </div>
                  )}
                  <div className="panel">
                     <div className="panel-heading"><h2>Scan Details</h2><span>Saved in your account</span></div>
                     <p>For a detailed list of your scans, open the History page.</p>
                     <button className="primary-btn" onClick={() => navigate("History")}>View Scan History</button>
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





function AuthPage({

   title, subtitle, buttonText, onSubmit, email, setEmail,

   password, setPassword, switchText, switchLabel, onSwitch

}) {

   const isRegister = buttonText === "Create Account";



   const [firstName, setFirstName] = React.useState("");

   const [secondName, setSecondName] = React.useState("");

   const [country, setCountry] = React.useState("Pakistan|+92");

   const [phone, setPhone] = React.useState("");

   const [confirmPassword, setConfirmPassword] = React.useState("");

   const [error, setError] = React.useState("");



   const handleSubmit = (e) => {

     if (!isRegister) {

   onSubmit(e, { isLogin: true });

   return;

}

      e.preventDefault();

      setError("");



      if (password !== confirmPassword) {

         setError("Password and Confirm Password do not match!");

         return;

      }



      const [countryName, countryCode] = country.split("|");



      onSubmit(e, {

         firstName,

         secondName,

         country: countryName,

         countryCode,

         phone,

         email,

         password

      });

   };



   return (

      <section className="auth-area">

         <form className="auth-card" onSubmit={handleSubmit}>

            <div className="auth-icon">🛡️</div>

            <div className="eyebrow">CYBERGUARD ACCOUNT</div>



            <h1>{title}</h1>

            <p>{subtitle}</p>



            {isRegister && (

               <>

                  <label>First Name</label>

                  <input

                     type="text"

                     required

                     placeholder="Enter first name"

                     value={firstName}

                     onChange={(e) => setFirstName(e.target.value)}

                  />



                  <label>Second Name</label>

                  <input

                     type="text"

                     required

                     placeholder="Enter second name"

                     value={secondName}

                     onChange={(e) => setSecondName(e.target.value)}

                  />

               </>

            )}



            <label>Email Address</label>

            <input

               type="email"

               required

               placeholder="you@example.com"

               value={email}

               onChange={(e) => setEmail(e.target.value)}

            />



            {isRegister && (

               <>

                  <label>Country</label>

                  <select

                     required

                     value={country}

                     onChange={(e) => setCountry(e.target.value)}

                  >

                     <option value="Pakistan|+92">Pakistan (+92)</option>

                     <option value="United States|+1">United States (+1)</option>

                     <option value="United Kingdom|+44">United Kingdom (+44)</option>

                     <option value="India|+91">India (+91)</option>

                     <option value="United Arab Emirates|+971">UAE (+971)</option>

                     <option value="Saudi Arabia|+966">Saudi Arabia (+966)</option>

                     <option value="Canada|+1">Canada (+1)</option>

                     <option value="Australia|+61">Australia (+61)</option>

                     <option value="Germany|+49">Germany (+49)</option>

                     <option value="Turkey|+90">Turkey (+90)</option>

                  </select>



                  <label>Phone Number</label>

                  <input

                     type="tel"

                     required

                     placeholder="3001234567"

                     value={phone}

                     onChange={(e) => setPhone(e.target.value)}

                  />

               </>

            )}



            <label>Password</label>

            <input

               type="password"

               required

               minLength="8"

               placeholder="Enter password"

               value={password}

               onChange={(e) => setPassword(e.target.value)}

            />



            {isRegister && (

               <>

                  <label>Confirm Password</label>

                  <input

                     type="password"

                     required

                     minLength="8"

                     placeholder="Confirm password"

                     value={confirmPassword}

                     onChange={(e) => setConfirmPassword(e.target.value)}

                  />

               </>

            )}



            {error && <p className="auth-error">{error}</p>}



            <button className="primary-btn auth-submit" type="submit">

               {buttonText} →

            </button>



            <div className="auth-switch">

               {switchText}{" "}

               <button type="button" onClick={onSwitch}>

                  {switchLabel}

               </button>

            </div>



            <small>CyberGuard Account Security</small>

         </form>

      </section>

   );

}





function HistoryTable({ history }) {

   return (

      <div className="panel history-panel">

         <div className="panel-heading"><h2>Recent Scan Activity</h2><span>Saved database records</span></div>

         {history.length === 0 ? <p className="empty-state">No saved scans yet. Open Scanner to run your first scan.</p> :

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
