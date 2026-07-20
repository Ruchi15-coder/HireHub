import { Link } from "react-router-dom"
import "../styles/Home.css"
import { useEffect, useState } from "react";
import axios from "axios";
function Home() {

    const role = localStorage.getItem("role")
    const [latestJobs, setLatestJobs] = useState([]);
    const [allJobs, setAllJobs] = useState([]);
    const totalJobs = allJobs.length;

    const totalCompanies =
    new Set(
        allJobs.map(job => job.company_name)
    ).size;

    const totalLocations =
    new Set(
        allJobs.map(job => job.location)
    ).size;
    useEffect(() => {

    axios
        .get("http://127.0.0.1:8000/api/jobs/all/")
        .then((response) => {

            const jobs = response.data.results;

            setAllJobs(jobs);

            setLatestJobs(
            jobs.slice(0,3)
            );

        })
        .catch((error) => {

            console.log(error);

        });

}, []);

    return (

    <div className="home">

        {/* HERO */}

        <section className="hero">

            <div className="hero-left">

                <h1>
                    Find Your Next
                    <span> Career Opportunity</span>
                </h1>

                <p>
                    Explore verified job opportunities from startups
                    and leading companies across India.

                    Whether you're searching for your first internship
                    or your next full-time role, HireHub helps you
                    connect with the right opportunities.
                </p>

                <div className="hero-buttons">

                    <Link
                        to="/jobs"
                        className="primary-btn"
                    >
                        Browse Jobs
                    </Link>

                    {
                        role === "recruiter" && (

                            <Link
                                to="/create-job"
                                className="secondary-btn"
                            >
                                Post a Job
                            </Link>

                        )
                    }

                </div>

            </div>

            <div className="hero-right">

    <div className="hero-summary">

        <h3>Why HireHub?</h3>

        <div className="summary-item">

            <span>💼</span>

            <div>

                <h4>{totalJobs}</h4>

                <p>Active Jobs</p>

            </div>

        </div>

        <div className="summary-item">

            <span>🏢</span>

            <div>

                <h4>{totalCompanies}</h4>

                <p>Companies Hiring</p>

            </div>

        </div>

        <div className="summary-item">

            <span>📍</span>

            <div>

                <h4>{totalLocations}</h4>

                <p>Locations</p>

            </div>

        </div>

        <hr />

        <div className="hero-points">

            <p>✔ Verified Job Listings</p>

            <p>✔ Easy Job Applications</p>

            <p>✔ Recruiter Dashboard</p>

        </div>

    </div>

</div>
</section>

        {/* STATS */}

        
        <section className="featured-jobs">

    <h2>Featured Opportunities</h2>

    <p className="featured-subtitle">
        Explore some of the latest opportunities posted by recruiters.
    </p>

    <div className="featured-grid">

        {
            latestJobs.map((job) => (

                <div
                    key={job.id}
                    className="featured-card"
                >

                    <h3>{job.title}</h3>

                    <p>🏢 {job.company_name}</p>

                    <p>📍 {job.location}</p>

                    <p>💰 ₹ {job.salary}</p>

                    <p>💼 {job.job_type}</p>

                    <Link
                        to={`/jobs/${job.id}`}
                        className="details-btn"
                    >
                        View Details →
                    </Link>

                </div>

            ))
        }

    </div>

</section>

        {/* FEATURES */}

        <section className="features">

            <h2>Why Choose HireHub?</h2>

            <div className="feature-grid">

                <div className="feature-card">

                    <h3>🔍 Smart Search</h3>

                    <p>
                        Find jobs by title, company and location
                        using powerful search and filters.
                    </p>

                </div>

                <div className="feature-card">

                    <h3>⚡ Easy Apply</h3>

                    <p>
                        Apply to opportunities in one click and
                        track all your applications.
                    </p>

                </div>

                <div className="feature-card">

                    <h3>👨‍💼 Recruiter Dashboard</h3>

                    <p>
                        Recruiters can create, edit and manage
                        jobs along with applicants.
                    </p>

                </div>

                <div className="feature-card">

                    <h3>📈 Career Growth</h3>

                    <p>
                        Discover opportunities from multiple
                        companies and build your career.
                    </p>

                </div>

            </div>

        </section>

    </div>

)}

export default Home

            

        












