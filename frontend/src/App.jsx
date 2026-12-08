import { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5000/api";

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

function App() {
  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [deadline, setDeadline] = useState("");

  const [interviewCompany, setInterviewCompany] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [interviewTime, setInterviewTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  async function loadData() {
    try {
      setError("");

      const [jobsResponse, interviewsResponse] = await Promise.all([
        fetch(`${API}/jobs`),
        fetch(`${API}/interviews`)
      ]);

      if (!jobsResponse.ok || !interviewsResponse.ok) {
        throw new Error("Could not load your data.");
      }

      setJobs(await jobsResponse.json());
      setInterviews(await interviewsResponse.json());
    } catch (err) {
      setError("Unable to connect to the backend. Please check that it is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function navigateTo(page) {
    setActivePage(page);
    const section = document.getElementById(page);

    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function addJob(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company,
          role,
          status,
          deadline: deadline || null
        })
      });

      if (!response.ok) throw new Error("Could not save application.");

      setCompany("");
      setRole("");
      setStatus("Applied");
      setDeadline("");

      await loadData();
      alert("Job application saved successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteJob(id) {
    if (!window.confirm("Are you sure you want to delete this application?")) return;

    try {
      const response = await fetch(`${API}/jobs/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Could not delete application.");

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(id, newStatus) {
    try {
      const response = await fetch(`${API}/jobs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error("Could not update application status.");

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateDeadline(id, newDeadline) {
    try {
      const response = await fetch(`${API}/jobs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deadline: newDeadline || null })
      });

      if (!response.ok) throw new Error("Could not update deadline.");

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addInterview(e) {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/interviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: interviewCompany,
          date: interviewDate,
          time: interviewTime
        })
      });

      if (!response.ok) throw new Error("Could not save interview.");

      setInterviewCompany("");
      setInterviewDate("");
      setInterviewTime("");

      await loadData();
      alert("Interview scheduled successfully!");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteInterview(id) {
    if (!window.confirm("Are you sure you want to delete this interview?")) return;

    try {
      const response = await fetch(`${API}/interviews/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Could not delete interview.");

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.role.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || job.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const today = new Date();
  const todayString =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const upcomingJobs = jobs
    .filter((job) => job.deadline && job.deadline >= todayString)
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const appliedCount = jobs.filter((job) => job.status === "Applied").length;
  const shortlistedCount = jobs.filter((job) => job.status === "Shortlisted").length;
  const interviewCount = jobs.filter((job) => job.status === "Interview").length;
  const selectedCount = jobs.filter((job) => job.status === "Selected").length;
  const rejectedCount = jobs.filter((job) => job.status === "Rejected").length;

  const progressItems = [
    { name: "Applied", count: appliedCount },
    { name: "Shortlisted", count: shortlistedCount },
    { name: "Interview", count: interviewCount },
    { name: "Selected", count: selectedCount },
    { name: "Rejected", count: rejectedCount }
  ];

  return (
    <div className="app-container">

      <aside className="sidebar">
        <h2>CareerTrack</h2>

        <nav>
          <p className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => navigateTo("Dashboard")}>
            ◈ Dashboard
          </p>

          <p className={activePage === "My Applications" ? "active" : ""}
            onClick={() => navigateTo("My Applications")}>
            ▣ My Applications
          </p>

          <p className={activePage === "Interviews" ? "active" : ""}
            onClick={() => navigateTo("Interviews")}>
            ◷ Interviews
          </p>

          <p className={activePage === "Settings" ? "active" : ""}
            onClick={() => navigateTo("Settings")}>
            ⚙ Settings
          </p>
        </nav>

        <div className="sidebar-bottom">
          <p>CareerTrack</p>
          <small>Student Career Manager</small>
        </div>
      </aside>

      <main className="main-content">

        <section id="Dashboard">
          <header className="dashboard-header">
            <div>
              <h1>Dashboard</h1>
              <p>Track your career journey in one place.</p>
            </div>

            <div className="profile">
              <span>Student</span>
              <div className="profile-icon">S</div>
            </div>
          </header>

          {error && <p className="error">{error}</p>}
          {loading && <p className="loading">Loading your data...</p>}

          <div className="stats-container">
            <div className="stat-card">
              <h3>Total Applications</h3>
              <h2>{jobs.length}</h2>
            </div>

            <div className="stat-card">
              <h3>Applied</h3>
              <h2>{appliedCount}</h2>
            </div>

            <div className="stat-card">
              <h3>Shortlisted</h3>
              <h2>{shortlistedCount}</h2>
            </div>

            <div className="stat-card">
              <h3>Rejected</h3>
              <h2>{rejectedCount}</h2>
            </div>
          </div>
        </section>

        <section className="applications progress-section">
          <h2>Application Progress Tracker</h2>
          <p>See the current status of all your job applications.</p>

          <div className="progress-list">
            {progressItems.map((item) => {
              const percentage = jobs.length
                ? (item.count / jobs.length) * 100
                : 0;

              return (
                <div className="progress-item" key={item.name}>
                  <div className="progress-heading">
                    <span>{item.name}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className={`progress-fill progress-${item.name.toLowerCase()}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="applications">
          <h2>📅 Upcoming Deadlines</h2>
          <p>Keep track of your approaching application deadlines.</p>

          {upcomingJobs.length === 0 ? (
            <p>No upcoming deadlines. Add a deadline to an application!</p>
          ) : (
            upcomingJobs.slice(0, 5).map((job) => (
              <div className="job-card" key={job.id}>
                <div className="job-details">
                  <h3>{job.company}</h3>
                  <p>{job.role}</p>
                  <p className="deadline-text">Deadline: {job.deadline}</p>
                </div>
              </div>
            ))
          )}
        </section>

        <section className="job-form">
          <h2>Add New Application</h2>

          <form onSubmit={addJob}>
            <input
              type="text"
              placeholder="Company Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Job Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            />

            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {statuses.map((item) => (
                <option value={item} key={item}>{item}</option>
              ))}
            </select>

            <label htmlFor="application-deadline">Application Deadline</label>
            <input
              id="application-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />

            <button type="submit">Add Application</button>
          </form>
        </section>

        <section className="applications" id="My Applications">
          <h2>Recent Applications</h2>

          <div className="search-controls">
            <input
              type="text"
              placeholder="Search company or job role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              {statuses.map((item) => (
                <option value={item} key={item}>{item}</option>
              ))}
            </select>
          </div>

          {filteredJobs.length === 0 ? (
            <p>No matching applications found.</p>
          ) : (
            filteredJobs.map((job) => (
              <div className="job-card" key={job.id}>
                <div className="job-details">
                  <h3>{job.company}</h3>
                  <p>{job.role}</p>

                  <label>Application Status</label>
                  <select
                    value={job.status}
                    onChange={(e) => updateStatus(job.id, e.target.value)}
                  >
                    {statuses.map((item) => (
                      <option value={item} key={item}>{item}</option>
                    ))}
                  </select>

                  <label>Application Deadline</label>
                  <input
                    type="date"
                    value={job.deadline || ""}
                    onChange={(e) => updateDeadline(job.id, e.target.value)}
                  />

                  <p className="deadline-text">
                    {job.deadline
                      ? `Deadline: ${job.deadline}`
                      : "No deadline added"}
                  </p>
                </div>

                <button className="delete-button" onClick={() => deleteJob(job.id)}>
                  Delete
                </button>
              </div>
            ))
          )}
        </section>

        <section className="interviews" id="Interviews">
          <h2>Schedule an Interview</h2>

          <form onSubmit={addInterview}>
            <input
              type="text"
              placeholder="Company Name"
              value={interviewCompany}
              onChange={(e) => setInterviewCompany(e.target.value)}
              required
            />

            <input
              type="date"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              required
            />

            <input
              type="time"
              value={interviewTime}
              onChange={(e) => setInterviewTime(e.target.value)}
              required
            />

            <button type="submit">Schedule Interview</button>
          </form>

          <h2>Upcoming Interviews</h2>

          {interviews.length === 0 ? (
            <p>No interviews scheduled yet.</p>
          ) : (
            interviews.map((interview) => (
              <div className="job-card" key={interview.id}>
                <div className="job-details">
                  <h3>{interview.company}</h3>
                  <p>Date: {interview.date}</p>
                  <p>Time: {interview.time}</p>
                </div>

                <button
                  className="delete-button"
                  onClick={() => deleteInterview(interview.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </section>

        <section id="Settings" className="settings-section">
          <h2>Settings</h2>
          <p>Application: CareerTrack</p>
          <p>Version: 1.0</p>
          <p>Database: SQLite</p>
        </section>

      </main>
    </div>
  );
}

export default App;