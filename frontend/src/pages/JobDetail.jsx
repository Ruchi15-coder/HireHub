import { useEffect, useState } from "react"
import { useNavigate, useParams, Link } from "react-router-dom"
import axios from "axios"
import "../styles/jobdetail.css"

function JobDetail() {

    const { id } = useParams()

    const navigate = useNavigate()

    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {

        axios
            .get(`http://127.0.0.1:8000/api/jobs/${id}/`)
            .then((response) => {
                
                console.log(response.data)

                setJob(response.data)
                

                setLoading(false)

            })
            .catch((error) => {

                console.log(error)
                setLoading(false)

            })

    }, [id])

    if (!job) {
        return <h2>Loading...</h2>
    }

    const role = localStorage.getItem("role")
    const username = localStorage.getItem("username")

    const isOwner =
        job.created_by_username === username

    const handleApply = async () => {

        try {

            const token =
                localStorage.getItem("access")

            const response = await axios.post(
                `http://127.0.0.1:8000/api/jobs/${id}/apply/`,
                {},
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            )

            console.log(response.data)

            alert("Applied Successfully!")

        } catch (error) {

            if (error.response) {

                alert(error.response.data.error)

            }

        }

    }

    const handleDelete = async () => {

        const confirmDelete =
            window.confirm(
                "Are you sure you want to delete this job?"
            )

        if (!confirmDelete) return

        try {

            const token =
                localStorage.getItem("access")

            await axios.delete(
                `http://127.0.0.1:8000/api/jobs/${id}/`,
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            )

            alert("Job deleted successfully!")

            navigate("/my-jobs")

        } catch (error) {

            console.log(error)

            alert("Failed to delete job")

        }

    }

    return (

<div className="job-detail-page">

    <div className="job-detail-card">

        <div className="job-header">

            {
                job.logo ?

                <img
                    src={`http://127.0.0.1:8000${job.logo}`}
                    className="job-logo"
                    alt={job.company_name}
                />

                :

                <div className="job-default-logo">
                    🏢
                </div>
            }

            <div>

                <h1>{job.title}</h1>

                <h3>{job.company_name}</h3>

            </div>

        </div>

        <div className="job-info">

            <span>📍 {job.location}</span>

            <span>💼 {job.job_type}</span>

            <span>💰 ₹{job.salary}</span>

        </div>

        <div className="description-box">

            <h2>Job Description</h2>

            <p>{job.description}</p>

        </div>

        <div className="job-buttons">

            {

                role === "job_seeker" &&

                <button
                    className="apply-btn"
                    onClick={handleApply}
                >
                    Apply Now
                </button>

            }

            {

                role === "recruiter"
                &&
                isOwner
                &&
                <>

                    <Link to={`/edit-job/${job.id}`}>

                        <button className="edit-btn">

                            Edit

                        </button>

                    </Link>

                    <button
                        className="delete-btn"
                        onClick={handleDelete}
                    >
                        Delete
                    </button>

                </>

            }

        </div>

    </div>

</div>

)}

export default JobDetail