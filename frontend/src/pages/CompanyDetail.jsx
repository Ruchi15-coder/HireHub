import { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import axios from "axios"
import "../styles/companydetail.css"

function CompanyDetail() {

    const { id } = useParams()

    const navigate = useNavigate()

    const [company, setCompany] = useState(null)

    const [jobs, setJobs] = useState([])

    const [stats, setStats] = useState({
        total_jobs: 0,
        applications: 0,
        accepted: 0,
        rejected: 0,
        pending: 0
    })

    useEffect(() => {

        fetchCompany()

    }, [id])

    const fetchCompany = async () => {

        try {

            const response = await axios.get(

                `http://127.0.0.1:8000/api/jobs/companies/${id}/`

            )

            setCompany(response.data.company)

            setJobs(response.data.jobs)

            setStats(response.data.stats)

        }

        catch (error) {

            console.log(error)

        }

    }

    const handleDelete = async () => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this company?"
        )

        if (!confirmDelete) return

        try {

            const token = localStorage.getItem("access")

            await axios.delete(

                `http://127.0.0.1:8000/api/jobs/company/${id}/delete/`,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            )

            alert("Company Deleted Successfully!")

            navigate("/dashboard")

        }

        catch (error) {

            console.log(error)

        }

    }

    if (!company) {

        return <h2>Loading...</h2>

    }

    return (
<div className="company-page">

    {/* Cover */}
    <div className="company-cover">

        {company.cover_image ? (
            <img
                src={`http://127.0.0.1:8000${company.cover_image}`}
                className="cover-img"
                alt=""
            />
        ) : (
            <div className="cover-placeholder"></div>
        )}

    </div>

    {/* Main Card */}

    <div className="company-card">

        <div className="company-header">

            {company.logo ? (

                <img
                    src={`http://127.0.0.1:8000${company.logo}`}
                    className="company-logo"
                    alt={company.name}
                />

            ) : (

                <div className="default-logo">
                    🏢
                </div>

            )}

            <div className="company-info">

                <h1>{company.name}</h1>

                <p className="industry">
                    {company.industry}
                </p>

            </div>

        </div>

        {/* Details */}

        <div className="details-grid">

            <div className="detail-box">
                📍
                <span>{company.headquarters}</span>
            </div>

            <div className="detail-box">
                🌍
                <a href={company.website}>
                    {company.website}
                </a>
            </div>

            <div className="detail-box">
                📧
                <span>{company.email}</span>
            </div>

            <div className="detail-box">
                📞
                <span>{company.phone}</span>
            </div>

            <div className="detail-box">
                💼
                <a href={company.linkedin}>
                    LinkedIn
                </a>
            </div>

        </div>

        {/* About */}

        <div className="about-section">

            <h2>About Company</h2>

            <p>{company.about}</p>

        </div>

        {/* Buttons */}

        <div className="company-actions">

            <Link to={`/edit-company/${company.id}`}>
                <button>Edit Company</button>
            </Link>

            <Link to="/create-job">
                <button>Create Job</button>
            </Link>

            <button
                className="delete-btn"
                onClick={handleDelete}
            >
                Delete Company
            </button>

        </div>

    </div>

    {/* Statistics */}

    <h2 className="section-title">
        Company Statistics
    </h2>

    <div className="stats-grid">

        <div className="stat-card">
            <h2>{stats.total_jobs}</h2>
            <p>Jobs</p>
        </div>

        <div className="stat-card">
            <h2>{stats.applications}</h2>
            <p>Applications</p>
        </div>

        <div className="stat-card">
            <h2>{stats.accepted}</h2>
            <p>Accepted</p>
        </div>

        <div className="stat-card">
            <h2>{stats.pending}</h2>
            <p>Pending</p>
        </div>

    </div>

    {/* Jobs */}

    <h2 className="section-title">
        Open Positions
    </h2>

    <div className="jobs-list">

        {jobs.length === 0 ? (

            <p>No Jobs Posted.</p>

        ) : (

            jobs.map(job => (

                <div
                    className="job-card"
                    key={job.id}
                >

                    <div>

                        <h3>{job.title}</h3>

                    </div>

                    <Link to={`/jobs/${job.id}`}>

                        <button>

                            View

                        </button>

                    </Link>

                </div>

            ))

        )}

    </div>

</div>
)

}

export default CompanyDetail