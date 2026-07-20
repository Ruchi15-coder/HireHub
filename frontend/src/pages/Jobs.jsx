import { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"
import { Search, MapPin, Briefcase, ChevronLeft, ChevronRight, Building2 } from "lucide-react"
import "../styles/jobs.css"

function Jobs() {
    const [loading, setLoading] = useState(true)

    const [jobs, setJobs] = useState([])
    const [page, setPage] = useState(1)

    const [next, setNext] = useState(null)
    const [previous, setPrevious] = useState(null)

    const [search, setSearch] = useState("")
    const [location, setLocation] = useState("")
    const [jobType, setJobType] = useState("")

    const role = localStorage.getItem("role")

    const jobTypeLabels = {
        full_time: "Full Time",
        part_time: "Part Time",
        internship: "Internship"
    }

    const fetchJobs = async () => {
        setLoading(true)

        try {

            const response = await axios.get(
                "http://127.0.0.1:8000/api/jobs/all/",
                {
                    params: {
                        search,
                        location,
                        job_type: jobType,
                        page: page
                    }
                }
            )

            setJobs(response.data.results)
            setNext(response.data.next)
            setPrevious(response.data.previous)

        }

        catch (error) {

            console.log(error)

        }

        finally {

            setLoading(false)

        }

    }

    useEffect(() => {

        fetchJobs()

    }, [search, location, jobType, page])

    return (

        <div className="jobs-page">

            <div className="jobs-header">
                <h1>All Jobs</h1>
                <p>Browse verified openings from companies across India.</p>
            </div>

            <div className="jobs-filters">

                <div className="filter-search">
                    <Search size={17} className="filter-icon" />
                    <input
                        type="text"
                        placeholder="Search jobs, titles, keywords…"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value)
                            setPage(1)
                        }}
                    />
                </div>

                <select
                    value={location}
                    onChange={(e) => {
                        setLocation(e.target.value)
                        setPage(1)
                    }}
                >
                    <option value="">All Locations</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Pune">Pune</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Bangalore">Bangalore</option>
                </select>

                <select
                    value={jobType}
                    onChange={(e) => {
                        setJobType(e.target.value)
                        setPage(1)
                    }}
                >
                    <option value="">All Types</option>
                    <option value="full_time">Full Time</option>
                    <option value="part_time">Part Time</option>
                    <option value="internship">Internship</option>
                </select>

            </div>

            {

                loading ? (

                    <div className="jobs-grid">
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                            <div className="job-card skeleton" key={n} />
                        ))}
                    </div>

                ) : jobs.length === 0 ? (

                    <div className="jobs-empty">
                        <span className="jobs-empty-icon"><Briefcase size={26} /></span>
                        <h3>No jobs found</h3>
                        <p>Try adjusting your search or filters.</p>
                    </div>

                ) : (

                    <>

                    <div className="jobs-grid">

                        {

                            jobs.map((job) => (

                                <div className="job-card" key={job.id}>

                                    <div className="company-header">

                                        {
                                            job.logo ?

                                            <img
                                                src={job.logo}
                                                className="company-logo"
                                                alt={job.company_name}
                                            />

                                            :

                                            <div className="default-logo">
                                                <Building2 size={20} />
                                            </div>
                                        }

                                        <div className="company-info">
                                            <p className="job-title">{job.title}</p>
                                            <p className="company-name">{job.company_name}</p>
                                        </div>

                                    </div>

                                    <div className="job-details">

                                        <div className="job-detail-row">
                                            <MapPin size={14} />
                                            <span>{job.location}</span>
                                        </div>

                                        <div className="job-detail-row">
                                            <Briefcase size={14} />
                                            <span>{jobTypeLabels[job.job_type] || job.job_type}</span>
                                        </div>

                                        <div className="job-salary">
                                            ₹{Number(job.salary).toLocaleString("en-IN")}
                                            <span className="salary-period">/yr</span>
                                        </div>

                                    </div>

                                    <Link to={`/jobs/${job.id}`} className="job-card-btn-wrap">
                                        {

                                            role === "job_seeker" ? (
                                                <button className="apply-btn">Apply Now</button>
                                            ) : (
                                                <button className="view-btn">View Details</button>
                                            )

                                        }
                                    </Link>

                                </div>

                            ))

                        }

                    </div>

                    <div className="jobs-pagination">

                        <button
                            className="page-btn"
                            disabled={!previous}
                            onClick={() => setPage(page - 1)}
                        >
                            <ChevronLeft size={16} />
                            Previous
                        </button>

                        <span className="page-indicator">Page {page}</span>

                        <button
                            className="page-btn"
                            disabled={!next}
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                            <ChevronRight size={16} />
                        </button>

                    </div>

                    </>

                )

            }

        </div>

    )
}

export default Jobs
