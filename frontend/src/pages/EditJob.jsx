import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import api from "../api"

function EditJob() {

    const { id } = useParams()

    const navigate = useNavigate()

    const [title, setTitle] = useState("")
    const [companyName, setCompanyName] = useState("")
    const [description, setDescription] = useState("")
    const [location, setLocation] = useState("")
    const [jobType, setJobType] = useState("")
    const [salary, setSalary] = useState("")
    const [formData, setFormData] = useState({
        title: '',
        company_name: '',
        description: '',
        location: '',
        job_type: '',
        salary: ''})
    useEffect(() => {

        api.get(`/api/jobs/${id}/`)
        .then((response) => {

            const job = response.data

            setTitle(job.title)
            setCompanyName(job.company_name)
            setDescription(job.description)
            setLocation(job.location)
            setJobType(job.job_type)
            setSalary(job.salary)

        })

    }, [id])

    const handleSubmit = async (e) => {

        e.preventDefault()

        try {

            await api.patch(`/api/jobs/${id}/`, {
    title,
    description,
    location,
    job_type: jobType,
    salary
})

            alert("Job Updated!")

            navigate("/my-jobs")

        }

        catch(error){

            console.log(error)

            alert("Update failed: " + JSON.stringify(error.response?.data))

        }

    }

    return (

        <div>

            <h1>Edit Job</h1>

            <form onSubmit={handleSubmit}>

                <input
                    value={title}
                    onChange={(e)=>setTitle(e.target.value)}
                />

                <br /><br />

                <input
                    value={companyName}
                    onChange={(e)=>setCompanyName(e.target.value)}
                />

                <br /><br />

                <textarea
                    value={description}
                    onChange={(e)=>setDescription(e.target.value)}
                />

                <br /><br />

                <input
                    value={location}
                    onChange={(e)=>setLocation(e.target.value)}
                />

                <br /><br />

                <select
                    value={jobType}
                    onChange={(e)=>setJobType(e.target.value)}
                >

                    <option value="full_time">
                        Full Time
                    </option>

                    <option value="part_time">
                        Part Time
                    </option>

                    <option value="internship">
                        Internship
                    </option>

                </select>

                <br /><br />

                <input
                    type="number"
                    value={salary}
                    onChange={(e)=>setSalary(e.target.value)}
                />

                <br /><br />

                <button>
                    Update Job
                </button>

            </form>

        </div>

    )

}

export default EditJob