import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import api from "../api"
import "../styles/applicants.css"

function Applicants() {

    const { id } = useParams()

    const [applications, setApplications] = useState([])

    const updateStatus = async (applicationId, newStatus) => {

        try {

            const response = await api.patch(
                `/api/jobs/applications/${applicationId}/status/`,
                {
                    status: newStatus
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

        api.get(`/api/jobs/${id}/applications/`)
            
        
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
                key={application.id}
                    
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
           href={application.resume}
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