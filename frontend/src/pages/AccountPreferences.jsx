import { useEffect, useState } from "react"
import api, { baseURL } from "../api"
import "../styles/AccountPreferences.css"

function AccountPreferences() {

    const [profile, setProfile] = useState({

        full_name: "",

        username: "",

        email: "",

        phone: "",

        profile_photo: null

    })

    useEffect(() => {

        api.get("/api/jobs/profile/")

        .then(res => {

            setProfile({

                full_name: res.data.full_name || "",

                username: res.data.username,

                email: res.data.email,

                phone: res.data.phone || "",

                profile_photo: res.data.profile_photo

            })

        })

    }, [])

    const handleChange = (e) => {

        setProfile({

            ...profile,

            [e.target.name]: e.target.value

        })

    }

    const handleSave = () => {

        alert("Profile Update API Next")

    }

    return (

        <div className="account-page">

            <div className="account-card">

                <h1>

                    Account Preferences

                </h1>

                <p>

                    Update your personal information.

                </p>

                <div className="photo-section">

                    {

                        profile.profile_photo ?

                        <img

                            src={`${baseURL}${profile.profile_photo}`}

                            className="profile-photo"

                        />

                        :

                        <div className="photo-placeholder">

                            👤

                        </div>

                    }

                    <input

                        type="file"

                    />

                </div>

                <input

                    name="full_name"

                    placeholder="Full Name"

                    value={profile.full_name}

                    onChange={handleChange}

                />

                <input

                    name="username"

                    value={profile.username}

                    onChange={handleChange}

                />

                <input

                    name="email"

                    value={profile.email}

                    onChange={handleChange}

                />

                <input

                    name="phone"

                    placeholder="Phone"

                    value={profile.phone}

                    onChange={handleChange}

                />

                <button

                    onClick={handleSave}

                >

                    Save Changes

                </button>

            </div>

        </div>

    )

}

export default AccountPreferences