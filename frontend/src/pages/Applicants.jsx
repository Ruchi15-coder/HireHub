import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import axios from "axios"
import "../styles/applicants.css"

function Applicants() {

    const { id } = useParams()

    const [applications, setApplications] = useState([])

    const updateStatus = async (applicationId, newStatus) => {

        const token = localStorage.getItem("access")

        try {

            const response = await axios.patch(
                `http://127.0.0.1:8000/api/jobs/applications/${applicationId}/status/`,
                {
                    status: newStatus
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setApplications(
                applications.map((application) =>
                    application.id === applicationId
                        ? response.data
                        : application
                )
            )

        } catch (error) {

            alert(
                error.response?.data?.error ||
                "Something went wrong."
            )

        }

    }

    useEffect(() => {

        const token = localStorage.getItem("access")

        axios.get(
            `http://127.0.0.1:8000/api/jobs/${id}/applications/`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        .then((response) => {

            setApplications(response.data)

        })
        .catch((error) => {

            console.log(error)

        })

    }, [id])

    return (

        <div className="applicants-page">

            <h1>Applicants</h1>

            {applications.map((application) => (

                <div className="applicant-card"
                    
                >

                    <h2>{application.applicant_name}</h2>

                    <p>
                        Applied For: {application.job_title}
                    </p>

                    <p>
                        Applied On:{" "}
                        {new Date(
                            application.applied_at
                        ).toLocaleDateString()}
                    </p>

                    <p>
                        Status :
                        <span className={`status ${application.status}`}>
                            {" "}{application.status}
                        </span>
                    </p>
                    {
    application.resume && (

        <a
            href={`http://127.0.0.1:8000${application.resume}`}
            download
        >
            ⬇ Download Resume
        </a>

    )
}

                    <div
                        className="action-buttons"
                        style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "15px"
                        }}
                    >

                        {application.status === "applied" && (

                            <button className="review-btn"
                                onClick={() =>
                                    updateStatus(
                                        application.id,
                                        "review"
                                    )
                                }
                            >
                                Move to Review
                            </button>

                        )}

                        {application.status === "review" && (

                            <>
                                <button className="shortlist-btn"
                                    onClick={() =>
                                        updateStatus(
                                            application.id,
                                            "shortlisted"
                                        )
                                    }
                                >
                                    Shortlist
                                </button>

                                <button className="reject-btn"
                                    onClick={() =>
                                        updateStatus(
                                            application.id,
                                            "rejected"
                                        )
                                    }
                                >
                                    Reject
                                </button>
                            </>
                            

                        )}

                        {application.status === "shortlisted" && (

                            <>
                                <button className="accept-btn"
                                    onClick={() =>
                                        updateStatus(
                                            application.id,
                                            "accepted"
                                        )
                                    }
                                >
                                    Accept
                                </button>

                                <button
                                    onClick={() =>
                                        updateStatus(
                                            application.id,
                                            "rejected"
                                        )
                                    }
                                >
                                    Reject
                                </button>
                            </>

                        )}

                        {application.status === "accepted" && (

                            <p>🎉 Final Decision: Accepted</p>

                        )}

                        {application.status === "rejected" && (

                            <p>❌ Final Decision: Rejected</p>

                        )}

                    </div>

                </div>

            ))}

        </div>

    )

}

export default Applicants