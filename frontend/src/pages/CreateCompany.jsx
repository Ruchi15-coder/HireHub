import { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"

function CreateCompany() {

    const navigate = useNavigate()

    const [name, setName] = useState("")
    const [logo, setLogo] = useState(null)
    const [coverImage, setCoverImage] = useState(null)
    const [about, setAbout] = useState("")
    const [website, setWebsite] = useState("")
    const [industry, setIndustry] = useState("")
    const [companySize, setCompanySize] = useState("")
    const [foundedYear, setFoundedYear] = useState("")
    const [headquarters, setHeadquarters] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [linkedin, setLinkedin] = useState("")

    const handleSubmit = async (e) => {

        e.preventDefault()

        const token = localStorage.getItem("access")

        const formData = new FormData()

        formData.append("name", name)
        formData.append("about", about)
        formData.append("website", website)
        formData.append("industry", industry)
        formData.append("company_size", companySize)
        formData.append("founded_year", foundedYear)
        formData.append("headquarters", headquarters)
        formData.append("email", email)
        formData.append("phone", phone)
        formData.append("linkedin", linkedin)
        

        if (logo) {
            formData.append("logo", logo)
        }

        if (coverImage) {
            formData.append("cover_image", coverImage)
        }

        try {

            await axios.post(
                "http://127.0.0.1:8000/api/jobs/companies/create/",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            console.log(company.logo)

            alert("Company Created Successfully!")

            navigate("/dashboard")

        }

        catch (error) {

            alert(JSON.stringify(error.response.data))

            alert("Failed to create company")

        }

    }

    return (

        <form onSubmit={handleSubmit}>

            <h1>Create Company</h1>

            <input
                placeholder="Company Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <br /><br />

            <textarea
                placeholder="About Company"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="Website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="Industry"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
            />

            <br /><br />

            <select
    value={companySize}
    onChange={(e) => setCompanySize(e.target.value)}
>
    <option value="">Select Company Size</option>

    <option value="1-10">1-10 Employees</option>

    <option value="11-50">11-50 Employees</option>

    <option value="51-200">51-200 Employees</option>

    <option value="201-1000">201-1000 Employees</option>

    <option value="1000+">1000+ Employees</option>
</select>

            <br /><br />

            <input
                placeholder="Founded Year"
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="Headquarters"
                value={headquarters}
                onChange={(e) => setHeadquarters(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
            />

            <br /><br />

            <input
                placeholder="LinkedIn"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
            />

            <br /><br />

            <label>Company Logo</label>

            <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogo(e.target.files[0])}
            />

            <br /><br />

            <label>Cover Image</label>

            <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImage(e.target.files[0])}
            />

            <br /><br />

            <button type="submit">
                Create Company
            </button>

        </form>

    )

}

export default CreateCompany