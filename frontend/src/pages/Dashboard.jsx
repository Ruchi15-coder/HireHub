import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "../styles/dashboard.css";

/* ---------- Inline icon set (no extra dependency needed) ---------- */
/* Simple stroke-based icons, 24x24, currentColor so they inherit the
   badge tint set in CSS. Swap for lucide-react later if you install it. */

const IconBriefcase = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M3 12h18" />
    </svg>
);

const IconDocument = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6M9 17h6" />
    </svg>
);

const IconBuilding = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 16h1M14 16h1" />
    </svg>
);

const IconClock = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
    </svg>
);

const IconCheck = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 12.5l2.5 2.5 4.5-5" />
    </svg>
);

const IconX = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" />
    </svg>
);

const IconRocket = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2c2.5 2 4 5.2 4 8.5 0 2-1 4-2 5.5l-2 2-2-2c-1-1.5-2-3.5-2-5.5C8 7.2 9.5 4 12 2Z" />
        <path d="M9 15l-3 3M15 15l3 3" />
        <circle cx="12" cy="10" r="1.6" />
    </svg>
);

function Dashboard() {
    const [stats, setStats] = useState({
        jobs_posted: 0,
        applications: 0,
        accepted: 0,
        rejected: 0,
        pending: 0,
        recent_jobs: []
    });

    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        const token = localStorage.getItem("access");

        try {
            const response = await axios.get(
                "http://127.0.0.1:8000/api/jobs/dashboard/",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setStats(response.data);
            setCompanies(response.data.companies || []);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard…</div>;
    }

    const username = localStorage.getItem("username");

    return (
        <div className="dashboard">

            {/* Header */}

            <div className="dashboard-header">
                <div>
                    <h1>
                        Welcome back{username ? `, ${username}` : ""}
                    </h1>

                    <p>
                        Here's what's happening with your jobs today.
                    </p>
                </div>
            </div>

            {/* Stats */}

            <div className="stats-grid">

                <div className="stat-card">
                    <span className="stat-icon icon-maroon"><IconBriefcase /></span>
                    <h2>{stats.jobs_posted}</h2>
                    <p>Jobs Posted</p>
                </div>

                <div className="stat-card">
                    <span className="stat-icon icon-orange"><IconDocument /></span>
                    <h2>{stats.applications}</h2>
                    <p>Applications</p>
                </div>

                <div className="stat-card">
                    <span className="stat-icon icon-maroon"><IconBuilding /></span>
                    <h2>{companies.length}</h2>
                    <p>Companies</p>
                </div>

                <div className="stat-card">
                    <span className="stat-icon icon-orange"><IconClock /></span>
                    <h2>{stats.pending}</h2>
                    <p>Pending</p>
                </div>

                <div className="stat-card">
                    <span className="stat-icon icon-green"><IconCheck /></span>
                    <h2>{stats.accepted}</h2>
                    <p>Accepted</p>
                </div>

                <div className="stat-card">
                    <span className="stat-icon icon-red"><IconX /></span>
                    <h2>{stats.rejected}</h2>
                    <p>Rejected</p>
                </div>

            </div>

            {/* Recent Jobs */}

            <section className="recent-jobs">

                <div className="section-header">
                    <h2>Recent Jobs</h2>
                </div>

                {
                    stats.recent_jobs.length === 0 ? (

                        <div className="empty-state">
                            <span className="empty-icon"><IconRocket /></span>
                            <h3>No jobs yet</h3>

                            <p>
                                Post your first job and start receiving
                                applications.
                            </p>
                        </div>

                    ) : (

                        stats.recent_jobs.map((job) => (

                            <div
                                key={job.id}
                                className="job-card"
                            >

                                <div>

                                    <h3>{job.title}</h3>

                                    <p className="job-company">
                                        <span className="inline-icon"><IconBuilding /></span>
                                        {job.company}
                                    </p>

                                    <small>
                                        {job.applications} Applicant(s)
                                    </small>

                                </div>

                                <Link
                                    to={`/jobs/${job.id}/applicants`}
                                    className="primary-btn"
                                >
                                    View Applicants
                                </Link>

                            </div>

                        ))

                    )
                }

            </section>

            {/* Companies */}

            <section className="companies-section">

                <div className="section-header">

                    <h2>My Companies</h2>

                    <Link to="/create-company">
                        <button className="primary-btn">
                            + Create Company
                        </button>
                    </Link>

                </div>

                {
                    companies.length === 0 ? (

                        <div className="empty-state">

                            <span className="empty-icon"><IconBuilding /></span>
                            <h3>No companies yet</h3>

                            <p>
                                Create your first company to start posting jobs.
                            </p>

                        </div>

                    ) : (

                        <div className="companies-grid">

                            {
                                companies.map((company) => (

                                    <div
                                        key={company.id}
                                        className="company-card"
                                    >

                                        {
                                            company.logo ? (

                                                <img
                                                    src={`http://127.0.0.1:8000${company.logo}`}
                                                    alt={company.name}
                                                    className="company-logo"
                                                />

                                            ) : (

                                                <div className="default-logo">
                                                    <IconBuilding />
                                                </div>

                                            )
                                        }

                                        <div>

                                            <h3>
                                                <Link to={`/companies/${company.id}`}>
                                                    {company.name}
                                                </Link>
                                            </h3>

                                            <p>{company.industry}</p>

                                        </div>

                                    </div>

                                ))
                            }

                        </div>

                    )
                }

            </section>

        </div>
    );
}

export default Dashboard;
