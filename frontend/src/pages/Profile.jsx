import { useEffect, useState } from "react"
import axios from "axios"
import "../styles/profile.css"

function Profile() {

    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [editMode, setEditMode] = useState(false)
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [phone, setPhone] = useState("")
    const [bio, setBio] = useState("")
    const [skills, setSkills] = useState("")
    const [linkedin, setLinkedin] = useState("")
    const [github, setGithub] = useState("")

    const [profilePhoto, setProfilePhoto] = useState(null)
    const [resume, setResume] = useState(null)

    useEffect(() => {

        const token = localStorage.getItem("access")

        axios.get(
            "http://127.0.0.1:8000/api/profile/",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        .then((response) => {

            setUser(response.data)

            setUsername(response.data.username)
            setEmail(response.data.email)
            setPhone(response.data.phone || "")
            setBio(response.data.bio || "")
            setSkills(response.data.skills || "")
            setLinkedin(response.data.linkedin || "")
            setGithub(response.data.github || "")

            setLoading(false)

        })
        .catch((error) => {

            console.log(error)
            setLoading(false)

        })

    }, [])

    const handleSave = async () => {

        const token = localStorage.getItem("access")

        const formData = new FormData()

        formData.append("username", username)
        formData.append("email", email)
        formData.append("phone", phone)
        formData.append("bio", bio)
        formData.append("skills", skills)
        formData.append("linkedin", linkedin)
        formData.append("github", github)

        if (profilePhoto) {
            formData.append("profile_photo", profilePhoto)
        }

        if (resume) {
            formData.append("resume", resume)
        }

        try {

            const response = await axios.patch(
                "http://127.0.0.1:8000/api/pprofile/",
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setUser(response.data)

            setEditMode(false)

            alert("Profile Updated!")

        }

        catch (error) {

            console.log(error)

            alert("Failed to update profile")

        }

    }

    if (loading) {

        return <h2>Loading...</h2>

    }

    return (

        <div className="profile-container">

            <div className="profile-card">

                <div className="avatar">

                    {
                        user.profile_photo ?

                        (
                            <img
    src={`http://127.0.0.1:8000${user.profile_photo}`}
    alt="Profile"
/>
                        )

                        :

                        (
                            user.username[0].toUpperCase()
                        )
                    }

                </div>

                {

                    editMode ?

                    (

                        <>

                            <input
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                            />

                            <br /><br />

                            <input
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                            />

                            <br /><br />

                            <input
                                placeholder="Phone"
                                value={phone}
                                onChange={(e) =>
                                    setPhone(e.target.value)
                                }
                            />

                            <br /><br />

                            <textarea
                                placeholder="Bio"
                                value={bio}
                                onChange={(e) =>
                                    setBio(e.target.value)
                                }
                            />

                            <br /><br />

                            <input
                                placeholder="Skills"
                                value={skills}
                                onChange={(e) =>
                                    setSkills(e.target.value)
                                }
                            />

                            <br /><br />

                            <input
                                placeholder="LinkedIn"
                                value={linkedin}
                                onChange={(e) =>
                                    setLinkedin(e.target.value)
                                }
                            />

                            <br /><br />

                            <input
                                placeholder="GitHub"
                                value={github}
                                onChange={(e) =>
                                    setGithub(e.target.value)
                                }
                            />

                            <br /><br />

                            <label>Profile Photo</label>

                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                    setProfilePhoto(e.target.files[0])
                                }
                            />

                            <br /><br />

                            <label>Resume</label>

                            <input
                                type="file"
                                onChange={(e) =>
                                    setResume(e.target.files[0])
                                }
                            />

                            <br /><br />

                            <button onClick={handleSave}>
                                Save
                            </button>

                        </>

                    )

                    :

                    (

                        <>

                            <h1>{user.username}</h1>

                            <p><strong>Email:</strong> {user.email}</p>

<p><strong>Phone:</strong> {user.phone || "-"}</p>

<p><strong>Bio:</strong> {user.bio || "-"}</p>

<p><strong>Skills:</strong> {user.skills || "-"}</p>

<p><strong>LinkedIn:</strong> {user.linkedin || "-"}</p>

<p><strong>GitHub:</strong> {user.github || "-"}</p>

<p>
    <strong>Role:</strong>{" "}
    {user.role === "job_seeker"
        ? "Job Seeker"
        : "Recruiter"}
</p>
                            {
                                user.resume && (

                                    <a
                                        href={user.resume}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        📄 View Resume
                                    </a>

                                )
                            }

                            <br /><br />

                            <button
                                onClick={() =>
                                    setEditMode(true)
                                }
                            >
                                Edit Profile
                            </button>

                        </>

                    )

                }

            </div>

        </div>

    )

}

export default Profile