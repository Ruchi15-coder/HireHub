import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import axios from "axios"

function EditCompany() {

    const { id } = useParams()

    const navigate = useNavigate()

    const [formData, setFormData] = useState({

        name: "",
        industry: "",
        headquarters: "",
        website: "",
        email: "",
        phone: "",
        linkedin: "",
        about: "",
        logo: null

    })

    useEffect(() => {

        fetchCompany()

    }, [])

    const fetchCompany = async () => {

        try {

            const response = await axios.get(

                `http://127.0.0.1:8000/api/company/${id}/`

            )

            const company = response.data.company

            setFormData({

                name: company.name || "",
                industry: company.industry || "",
                headquarters: company.headquarters || "",
                website: company.website || "",
                email: company.email || "",
                phone: company.phone || "",
                linkedin: company.linkedin || "",
                about: company.about || "",
                logo: null

            })

        }

        catch (error) {

            console.log(error)

        }

    }

    const handleChange = (e) => {

        const { name, value, files } = e.target

        setFormData({

            ...formData,

            [name]: files ? files[0] : value

        })

    }

    const handleSubmit = async (e) => {

        e.preventDefault()

        const token = localStorage.getItem("access")

        const data = new FormData()

        Object.keys(formData).forEach((key) => {

            if (formData[key] !== null) {

                data.append(key, formData[key])

            }

        })

        try {

            await axios.patch(

                `http://127.0.0.1:8000/api/company/${id}/edit/`,

                data,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            )

            alert("Company Updated Successfully!")

            navigate(`/companies/${id}`)

        }

        catch (error) {

            console.log(error)

            alert("Failed to update company.")

        }

    }

    return (

        <div className="company-form-container">

            <h1>Edit Company</h1>

            <form onSubmit={handleSubmit}>

                <input
                    type="text"
                    name="name"
                    placeholder="Company Name"
                    value={formData.name}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="text"
                    name="industry"
                    placeholder="Industry"
                    value={formData.industry}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="text"
                    name="headquarters"
                    placeholder="Headquarters"
                    value={formData.headquarters}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="url"
                    name="website"
                    placeholder="Website"
                    value={formData.website}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="text"
                    name="phone"
                    placeholder="Phone"
                    value={formData.phone}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="url"
                    name="linkedin"
                    placeholder="LinkedIn"
                    value={formData.linkedin}
                    onChange={handleChange}
                />

                <br /><br />

                <textarea

                    name="about"
                    placeholder="About Company"
                    rows="6"
                    value={formData.about}
                    onChange={handleChange}

                />

                <br /><br />

                <input

                    type="file"
                    name="logo"
                    accept="image/*"
                    onChange={handleChange}

                />

                <br /><br />

                <button type="submit">

                    Update Company

                </button>

            </form>

        </div>

    )

}

export default EditCompany