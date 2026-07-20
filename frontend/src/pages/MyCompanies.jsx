import { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"

function MyCompanies() {

    const [companies, setCompanies] = useState([])

    useEffect(() => {

        const token = localStorage.getItem("access")

        axios.get(
            "http://127.0.0.1:8000/api/jobs/companies/",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        .then((response) => {

            setCompanies(response.data)

        })
        .catch((error) => {

            console.log(error)
            console.log(company)

        })

    }, [])

    return (
        

        <div>
            <p>{company.logo}</p>

            <h1>My Companies</h1>

            <Link to="/create-company">

                <button>
                    + Create Company
                </button>

            </Link>

            <br /><br />

            {

                companies.length === 0 ?

                (

                    <h2>
                        You haven't created any company yet.
                    </h2>

                )

                :

                (

                    companies.map((company) => (

                        <div
                            key={company.id}
                            style={{
                                border: "1px solid #ddd",
                                padding: "20px",
                                margin: "20px 0",
                                borderRadius: "10px"
                            }}
                        >

                            {

                                company.logo &&

                                <img
                                   src={`http://127.0.0.1:8000${company.logo}`}
                                    alt={company.name}
                                    width="80"
                                />

                            }

                            <h3>

    <Link to={`/companies/${company.id}`}>
        {company.name}
    </Link>

</h3>

                            <p>{company.industry}</p>

                            <p>{company.headquarters}</p>

                            <Link
                                to={`/companies/${company.id}`}
                            >

                                <button>

                                    View Company

                                </button>

                            </Link>

                        </div>

                    ))

                )

            }

        </div>

    )

}

export default MyCompanies