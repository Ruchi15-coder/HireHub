import { useEffect, useState } from "react"
import api from "../api"
import { Link } from "react-router-dom"

function MyJobs() {

    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {

        const token = localStorage.getItem("access")
        setLoading(true)

        api.get(
            `/api/jobs/my-jobs/`,
            
        )
        
        .then((response) => {

            console.log(response.data)

            setJobs(response.data)
            setLoading(false)

        })
        .catch((error) => {

            console.log(error)
            setLoading(false)

        })

    }, [])
    if (loading) {

    return <h2>Loading...</h2>

}

    const handleDelete = async (id) => {

        const token = localStorage.getItem("access")

        try {

            await api.delete(
                `/api/jobs/${id}/`,
                
            )

            alert("Job deleted successfully!")

            setJobs(
                jobs.filter((job) => job.id !== id)
            )

        } catch (error) {

            console.log(error)

            alert("Failed to delete job")

        }

    }

    return (

        <div>

            <h1>My Jobs</h1>

            {
                jobs.length === 0 ? (

                    <h2>No jobs posted yet.</h2>

                ) : (

                    jobs.map((job) => (

                        <div
                            key={job.id}
                            style={{
                                border: "1px solid #ddd",
                                padding: "20px",
                                margin: "20px",
                                borderRadius: "10px"
                            }}
                        >

                            <h2>{job.title}</h2>

                            <p>
                                <b>Company:</b> {job.company_name}
                            </p>

                            <p>
                                <b>Location:</b> {job.location}
                            </p>

                            <p>
                                <b>Salary:</b> ₹{job.salary}
                            </p>

                            <button
                                onClick={() => handleDelete(job.id)}
                            >
                                Delete Job
                            </button>

                            {" "}

                            <Link
                                to={`/edit-job/${job.id}`}
                            >
                                <button>
                                    Edit
                                </button>
                            </Link>

                            {" "}

                            <Link
                                to={`/jobs/${job.id}/applicants`}
                            >
                                <button>
                                    View Applicants
                                </button>
                            </Link>

                        </div>

                    ))

                )
            }

        </div>

    )
}

export default MyJobs