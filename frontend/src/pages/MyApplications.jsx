import { useEffect, useState } from "react"
import api from "../api"
import "../styles/applications.css"

function MyApplications() {

    const [applications, setApplications] =
        useState([])
    
    useEffect(() => {

        

        api.get(`/api/jobs/my-applications/`)
            
        
        .then((response) => {

            console.log(response.data)

            setApplications(
                response.data
            )

        })
        .catch((error) => {
            console.log(error)
        })

    }, [])

    return (

        <div  className="applications-page">

            <h1>My Applications</h1>

            {
                applications.length === 0 ? (
            <div className="empty-state">

        <h2> 📭 No Applications Yet.</h2>
        </div>

    ) : (
                applications.map(
                    (application) => (

                        <div
    key={application.id}
    className="application-card"
>

    <h2>

        {application.job_title}

    </h2>

    <p>

        👤 Recruiter

    </p>

    <p>

        📅 Applied on {" "}

        {

            new Date(
                application.applied_at
            ).toLocaleDateString()

        }

    </p>

    <p>

        Status

        <span
            className={`status ${application.status}`}
        >

            {application.status}

        </span>

    </p>

</div>
                    )
                )
            )
            }

        </div>

    )
}

export default MyApplications