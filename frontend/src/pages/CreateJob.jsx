import { useState, useEffect } from "react"
import axios from "axios"
import "../styles/CreateJob.css"

function CreateJob() {

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [location, setLocation] = useState("")
    const [jobType, setJobType] = useState("full_time")
    const [salary, setSalary] = useState("")

    const [companies, setCompanies] = useState([])
    const [company, setCompany] = useState("")
    const [companiesLoading, setCompaniesLoading] = useState(true)
    const [companiesError, setCompaniesError] = useState("")

    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {

        const fetchCompanies = async () => {

            setCompaniesLoading(true)
            setCompaniesError("")

            const token = localStorage.getItem("access")

            try {

                const response = await axios.get(
                    "http://127.0.0.1:8000/api/jobs/companies/",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                // DRF paginated views return { count, next, previous, results }
                // instead of a plain array. Handle both shapes so .map()
                // never breaks and companies silently fail to render.
                const data = response.data

                if (Array.isArray(data)) {
                    setCompanies(data)
                } else if (Array.isArray(data?.results)) {
                    setCompanies(data.results)
                } else {
                    console.warn("Unexpected companies response shape:", data)
                    setCompanies([])
                    setCompaniesError("Unexpected data format from server.")
                }

            }

            catch (error) {

                console.log(error.response?.data || error.message)

                if (error.response?.status === 401) {
                    setCompaniesError("You're not logged in (or your session expired). Please log in again.")
                } else {
                    setCompaniesError("Could not load companies. Is the backend running?")
                }

                setCompanies([])

            }

            finally {
                setCompaniesLoading(false)
            }

        }

        fetchCompanies()

    }, [])

    const handleSubmit = async (e) => {

        e.preventDefault()

        setSubmitting(true)

        const token = localStorage.getItem("access")

        const formData = new FormData()

        formData.append("title", title)
        formData.append("company", company)
        formData.append("description", description)
        formData.append("location", location)
        formData.append("job_type", jobType)
        formData.append("salary", salary)

        try {

            const response = await axios.post(
                "http://127.0.0.1:8000/api/jobs/create/",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            console.log(response.data)

            alert("Job created successfully!")

            setTitle("")
            setCompany("")
            setDescription("")
            setLocation("")
            setJobType("full_time")
            setSalary("")

        }

        catch (error) {

            console.log(error.response?.data)

            alert(
                error.response?.data?.detail ||
                "Failed to create job"
            )

        }

        finally {
            setSubmitting(false)
        }

    }

    return (

        <div className="cj-page">

            <div className="cj-card">

                <div className="cj-header">
                    <span className="cj-eyebrow">HireHub for Recruiters</span>
                    <h1 className="cj-title">Create Job</h1>
                    <p className="cj-subtitle">Post a verified opening and start receiving applications.</p>
                </div>

                <form className="cj-form" onSubmit={handleSubmit}>

                    <div className="cj-field">
                        <label className="cj-label" htmlFor="title">Job Title</label>
                        <input
                            id="title"
                            className="cj-input"
                            type="text"
                            placeholder="e.g. Frontend Developer"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="cj-field">
                        <label className="cj-label" htmlFor="company">Company</label>

                        <select
                            id="company"
                            className="cj-input cj-select"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            disabled={companiesLoading || !!companiesError}
                            required
                        >

                            <option value="">
                                {companiesLoading
                                    ? "Loading companies…"
                                    : companies.length === 0
                                        ? "No companies available"
                                        : "Select Company"}
                            </option>

                            {companies.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}
                                </option>
                            ))}

                        </select>

                        {companiesError && (
                            <p className="cj-error">{companiesError}</p>
                        )}

                        {!companiesLoading && !companiesError && companies.length === 0 && (
                            <p className="cj-hint">No companies found. Add a company first from your dashboard.</p>
                        )}
                    </div>

                    <div className="cj-field">
                        <label className="cj-label" htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            className="cj-input cj-textarea"
                            placeholder="Responsibilities, requirements, and any other details…"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        />
                    </div>

                    <div className="cj-row">

                        <div className="cj-field">
                            <label className="cj-label" htmlFor="location">Location</label>
                            <input
                                id="location"
                                className="cj-input"
                                type="text"
                                placeholder="e.g. Mumbai, India"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                required
                            />
                        </div>

                        <div className="cj-field">
                            <label className="cj-label" htmlFor="jobType">Job Type</label>
                            <select
                                id="jobType"
                                className="cj-input cj-select"
                                value={jobType}
                                onChange={(e) => setJobType(e.target.value)}
                            >
                                <option value="full_time">Full Time</option>
                                <option value="part_time">Part Time</option>
                                <option value="internship">Internship</option>
                            </select>
                        </div>

                    </div>

                    <div className="cj-field">
                        <label className="cj-label" htmlFor="salary">Salary</label>
                        <input
                            id="salary"
                            className="cj-input"
                            type="number"
                            placeholder="e.g. 60000"
                            value={salary}
                            onChange={(e) => setSalary(e.target.value)}
                            required
                        />
                    </div>

                    <button className="cj-submit" type="submit" disabled={submitting}>
                        {submitting ? "Posting…" : "Create Job"}
                    </button>

                </form>

            </div>

        </div>

    )

}

export default CreateJob
