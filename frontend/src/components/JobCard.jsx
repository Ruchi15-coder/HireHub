import { Link } from "react-router-dom"

function JobCard({
    id,
    title,
    company,
    location,
    role,
    isOwner,
    handleDelete
}) {

    return (
        <div
            style={{
                border: "1px solid #ddd",
                padding: "20px",
                margin: "20px",
                borderRadius: "12px"
            }}
        >
            <Link
                to={`/jobs/${id}`}
                style={{
                    textDecoration: "none",
                    color: "inherit"
                }}
            >
                <h2>{title}</h2>

                <p>🏢 {company}</p>

                <p>📍 {location}</p>
            </Link>

            {/* Job Seeker */}
            {
                role === "job_seeker" && (
                    <Link to={`/jobs/${id}`}>
                        <button>Apply Now</button>
                    </Link>
                )
            }

            {/* Recruiter (only owner) */}
            {
                role === "recruiter" && isOwner && (
                    <>
                        <Link to={`/jobs/edit/${id}`}>
                            <button>Edit</button>
                        </Link>

                        <button
                            onClick={() => handleDelete(id)}
                        >
                            Delete
                        </button>
                    </>
                )
            }

        </div>
    )
}

export default JobCard