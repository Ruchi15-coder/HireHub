import { useState } from "react";
import { useEffect } from "react";

import "../styles/AccountSettings.css";
import axios from "axios"
import {

User,

Building2,

Shield,

Bell,

Palette,

Lock,

TriangleAlert,

ChevronDown,

ChevronUp

} from "lucide-react";

function AccountSettings() {

    const role = localStorage.getItem("role")

    const isRecruiter = role === "recruiter"

    const [activeSection, setActiveSection] = useState("profile")
    const [profile,setProfile]=useState({

username:"",

email:"",

profile_photo:"",

bio:"",

phone:"",

skills:"",

linkedin:"",

github:""

})
const [loading, setLoading] = useState(true)

const [saving, setSaving] = useState(false)

    const [companySettings, setCompanySettings] = useState({

        default_company: "",

        show_email_to_applicants: true

    })

    const [companies, setCompanies] = useState([])

    const [savingCompany, setSavingCompany] = useState(false)

    const [security, setSecurity] = useState({

        current_password: "",

        new_password: "",

        confirm_password: ""

    })

    const [savingSecurity, setSavingSecurity] = useState(false)

    const [notifications, setNotifications] = useState({

        new_applicant: true,

        status_updates: true,

        job_expiring: true,

        marketing: false

    })

    const [theme, setTheme] = useState(localStorage.getItem("theme") || "light")

    const [privacy, setPrivacy] = useState({

        profile_visible: true

    })

const fetchProfile = async () => {

    const token = localStorage.getItem("access")

    console.log("Token:", token)

    try {

        const response = await axios.get(
            "http://127.0.0.1:8000/api/pprofile/",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        console.log("Response:", response.data)

        setProfile(response.data)

    }

    catch(error){

        console.log("Error:", error.response)

    }

    finally{

        setLoading(false)

    }

}

    const fetchCompanies = async () => {

        if(!isRecruiter) return

        const token = localStorage.getItem("access")

        try {

            const response = await axios.get(

                "http://127.0.0.1:8000/api/companies/",

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            )

            const data = response.data

            setCompanies(Array.isArray(data) ? data : (data?.results || []))

        }

        catch(error){

            console.log("Error:", error.response)

        }

    }

useEffect(() => {

    fetchProfile()

    fetchCompanies()

}, [])



const handleSave = async () => {

    const token = localStorage.getItem("access")

    const formData = new FormData()

    formData.append("username", profile.username)

    formData.append("email", profile.email)

    formData.append("bio", profile.bio)

    formData.append("phone", profile.phone)

    formData.append("skills", profile.skills)

    formData.append("linkedin", profile.linkedin)

    formData.append("github", profile.github)

    if(profile.profile_photo instanceof File){

        formData.append(

            "profile_photo",

            profile.profile_photo

        )

    }

    try{

        setSaving(true)

        const response = await axios.patch(

            "http://127.0.0.1:8000/api/pprofile/",

            formData,

            {

                headers:{

                    Authorization:`Bearer ${token}`

                }

            }

        )

        setProfile(response.data)

        alert("Profile Updated Successfully")

    }

    catch(error){

        console.log(error)

    }

    finally{

        setSaving(false)

    }

}

    const handleSaveCompanySettings = async () => {

        const token = localStorage.getItem("access")

        try {

            setSavingCompany(true)

            // Adjust endpoint to whatever you use for account-wide
            // recruiter preferences (separate from /api/companies/,
            // which manages individual company records).
            await axios.patch(

                "http://127.0.0.1:8000/api/recruiter-settings/",

                companySettings,

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            )

            alert("Company Settings Updated Successfully")

        }

        catch(error){

            console.log(error)

        }

        finally{

            setSavingCompany(false)

        }

    }

    const handleUpdatePassword = async () => {

        if(security.new_password !== security.confirm_password){

            alert("New password and confirm password do not match")

            return

        }

        const token = localStorage.getItem("access")

        try {

            setSavingSecurity(true)

            // Adjust endpoint to your actual password-change route.
            await axios.post(

                "http://127.0.0.1:8000/api/change-password/",

                {

                    current_password: security.current_password,

                    new_password: security.new_password

                },

                {

                    headers: {

                        Authorization: `Bearer ${token}`

                    }

                }

            )

            alert("Password Updated Successfully")

            setSecurity({

                current_password: "",

                new_password: "",

                confirm_password: ""

            })

        }

        catch(error){

            console.log(error.response)

            const data = error.response?.data

            // DRF validation errors come back per-field, e.g.
            // { "current_password": ["Current password is incorrect."],
            //   "new_password": ["This password is too short."] }
            // .detail is only present for non-field errors (auth, 500s, etc).

            let message = "Failed to update password"

            if(data){

                if(data.detail){

                    message = data.detail

                }

                else {

                    const fieldErrors = Object.values(data).flat()

                    if(fieldErrors.length > 0){

                        message = fieldErrors.join("\n")

                    }

                }

            }

            alert(message)

        }

        finally{

            setSavingSecurity(false)

        }

    }

    const handleThemeChange = (value) => {

        setTheme(value)

        localStorage.setItem("theme", value)

        document.documentElement.setAttribute("data-theme", value)

    }

    const handleDeleteAccount = () => {

        const confirmed = window.confirm(

            "This will permanently delete your account and all associated data. This cannot be undone. Continue?"

        )

        if(confirmed){

            // hook up to your actual delete-account API call

            console.log("Account deletion confirmed")

        }

    }



const toggleSection = (section) => {

    if(activeSection === section){

        setActiveSection("")

    }

    else{

        setActiveSection(section)

    }
}

    if(loading){
        return <div className="settings-page">Loading...</div>
    }

    return(
        <div className="settings-page">

    <div className="settings-header">

        <h1>

            Account Settings

        </h1>

        <p>

            Manage your HireHub account preferences.

        </p>

    </div>

    <div className="accordion">

    {/* Profile Information */}

    <div

        className="accordion-header"

        onClick={() => toggleSection("profile")}

    >

        <div className="accordion-title">

            <User size={20}/>

            <span>

                Profile Information

            </span>
            

        </div>

        {

            activeSection==="profile"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>
            

        }

    </div>

    {

        activeSection==="profile" && (

            <div className="accordion-body">

    <div className="profile-photo-section">

        {
            profile.profile_photo ?

            <img
                src={profile.profile_photo}
                className="profile-preview"
                alt="Profile"
            />

            :

            <div className="profile-placeholder">

                👤

            </div>

        }

        <input

            type="file"

            onChange={(e)=>

                setProfile({

                    ...profile,

                    profile_photo:e.target.files[0]

                })

            }

        />

    </div>

    <input

        className="settings-input"

        placeholder="Username"

        value={profile.username}

        onChange={(e)=>

            setProfile({

                ...profile,

                username:e.target.value

            })

        }

    />

    <input

        className="settings-input"

        placeholder="Email"

        value={profile.email}

        onChange={(e)=>

            setProfile({

                ...profile,

                email:e.target.value

            })

        }

    />

    <textarea

        className="settings-input"

        placeholder="Tell us about yourself"

        rows="4"

        value={profile.bio}

        onChange={(e)=>

            setProfile({

                ...profile,

                bio:e.target.value

            })

        }

    />

    <input

        className="settings-input"

        placeholder="Phone"

        value={profile.phone}

        onChange={(e)=>

            setProfile({

                ...profile,

                phone:e.target.value

            })

        }

    />

    <input

        className="settings-input"

        placeholder="Skills"

        value={profile.skills}

        onChange={(e)=>

            setProfile({

                ...profile,

                skills:e.target.value

            })

        }

    />

    <input

        className="settings-input"

        placeholder="LinkedIn"

        value={profile.linkedin}

        onChange={(e)=>

            setProfile({

                ...profile,

                linkedin:e.target.value

            })

        }

    />

    <input

        className="settings-input"

        placeholder="GitHub"

        value={profile.github}

        onChange={(e)=>

            setProfile({

                ...profile,

                github:e.target.value

            })

        }

    />

   <button

className="primary-btn"

onClick={handleSave}

disabled={saving}

>

{

saving ?

"Saving..."

:

"Save Changes"

}

</button>

</div>

        )

    }

    {/* Company Settings — recruiter only */}

    {

        isRecruiter && (

            <>

            <div

                className="accordion-header"

                onClick={() => toggleSection("company")}

            >

                <div className="accordion-title">

                    <Building2 size={20}/>

                    <span>

                        Company Settings

                    </span>

                </div>

                {

                    activeSection==="company"

                    ?

                    <ChevronUp/>

                    :

                    <ChevronDown/>

                }

            </div>

            {

                activeSection==="company" && (

                    <div className="accordion-body">

                        <p className="settings-hint">

                            Manage individual companies (logo, industry,
                            description) from your Dashboard → My Companies.
                            These are account-wide preferences that apply
                            across all your companies.

                        </p>

                        <select

                            className="settings-input"

                            value={companySettings.default_company}

                            onChange={(e) =>

                                setCompanySettings({

                                    ...companySettings,

                                    default_company: e.target.value

                                })

                            }

                        >

                            <option value="">

                                No default company — ask every time

                            </option>

                            {

                                companies.map((c) => (

                                    <option key={c.id} value={c.id}>

                                        {c.name}

                                    </option>

                                ))

                            }

                        </select>

                        <div className="toggle-row">

                            <div>

                                <p className="toggle-label">

                                    Show my email to applicants

                                </p>

                                <p className="toggle-desc">

                                    Applicants can contact you directly
                                    instead of only through HireHub.

                                </p>

                            </div>

                            <button

                                type="button"

                                className={`toggle-switch ${companySettings.show_email_to_applicants ? "on" : ""}`}

                                onClick={() =>

                                    setCompanySettings({

                                        ...companySettings,

                                        show_email_to_applicants: !companySettings.show_email_to_applicants

                                    })

                                }

                            >

                                <span className="toggle-knob" />

                            </button>

                        </div>

                        <button

                            className="primary-btn"

                            onClick={handleSaveCompanySettings}

                            disabled={savingCompany}

                        >

                            {

                                savingCompany ?

                                "Saving..."

                                :

                                "Save Changes"

                            }

                        </button>

                    </div>

                )

            }

            </>

        )

    }

    {/* Account & Security */}

    <div

        className="accordion-header"

        onClick={() => toggleSection("security")}

    >

        <div className="accordion-title">

            <Lock size={20}/>

            <span>

                Account &amp; Security

            </span>

        </div>

        {

            activeSection==="security"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>

        }

    </div>

    {

        activeSection==="security" && (

            <div className="accordion-body">

                <input

                    className="settings-input"

                    type="password"

                    placeholder="Current Password"

                    value={security.current_password}

                    onChange={(e) =>

                        setSecurity({

                            ...security,

                            current_password: e.target.value

                        })

                    }

                />

                <input

                    className="settings-input"

                    type="password"

                    placeholder="New Password"

                    value={security.new_password}

                    onChange={(e) =>

                        setSecurity({

                            ...security,

                            new_password: e.target.value

                        })

                    }

                />

                <input

                    className="settings-input"

                    type="password"

                    placeholder="Confirm New Password"

                    value={security.confirm_password}

                    onChange={(e) =>

                        setSecurity({

                            ...security,

                            confirm_password: e.target.value

                        })

                    }

                />

                <button

                    className="primary-btn"

                    onClick={handleUpdatePassword}

                    disabled={savingSecurity}

                >

                    {

                        savingSecurity ?

                        "Updating..."

                        :

                        "Update Password"

                    }

                </button>

            </div>

        )

    }

    {/* Notifications */}

    <div

        className="accordion-header"

        onClick={() => toggleSection("notifications")}

    >

        <div className="accordion-title">

            <Bell size={20}/>

            <span>

                Notifications

            </span>

        </div>

        {

            activeSection==="notifications"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>

        }

    </div>

    {

        activeSection==="notifications" && (

            <div className="accordion-body">

                {

                    isRecruiter ? (

                        <>

                        <div className="toggle-row">

                            <div>

                                <p className="toggle-label">New applicant received</p>

                                <p className="toggle-desc">Get notified when someone applies to your job.</p>

                            </div>

                            <button

                                type="button"

                                className={`toggle-switch ${notifications.new_applicant ? "on" : ""}`}

                                onClick={() =>

                                    setNotifications({

                                        ...notifications,

                                        new_applicant: !notifications.new_applicant

                                    })

                                }

                            >

                                <span className="toggle-knob" />

                            </button>

                        </div>

                        <div className="toggle-row">

                            <div>

                                <p className="toggle-label">Job posting expiring soon</p>

                            </div>

                            <button

                                type="button"

                                className={`toggle-switch ${notifications.job_expiring ? "on" : ""}`}

                                onClick={() =>

                                    setNotifications({

                                        ...notifications,

                                        job_expiring: !notifications.job_expiring

                                    })

                                }

                            >

                                <span className="toggle-knob" />

                            </button>

                        </div>

                        </>

                    ) : (

                        <div className="toggle-row">

                            <div>

                                <p className="toggle-label">Application status updates</p>

                                <p className="toggle-desc">Get notified when a recruiter updates your application.</p>

                            </div>

                            <button

                                type="button"

                                className={`toggle-switch ${notifications.status_updates ? "on" : ""}`}

                                onClick={() =>

                                    setNotifications({

                                        ...notifications,

                                        status_updates: !notifications.status_updates

                                    })

                                }

                            >

                                <span className="toggle-knob" />

                            </button>

                        </div>

                    )

                }

                <div className="toggle-row">

                    <div>

                        <p className="toggle-label">Product updates &amp; tips</p>

                        <p className="toggle-desc">Occasional emails about new HireHub features.</p>

                    </div>

                    <button

                        type="button"

                        className={`toggle-switch ${notifications.marketing ? "on" : ""}`}

                        onClick={() =>

                            setNotifications({

                                ...notifications,

                                marketing: !notifications.marketing

                            })

                        }

                    >

                        <span className="toggle-knob" />

                    </button>

                </div>

            </div>

        )

    }

    {/* Appearance */}

    <div

        className="accordion-header"

        onClick={() => toggleSection("appearance")}

    >

        <div className="accordion-title">

            <Palette size={20}/>

            <span>

                Appearance

            </span>

        </div>

        {

            activeSection==="appearance"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>

        }

    </div>

    {

        activeSection==="appearance" && (

            <div className="accordion-body">

                <p className="settings-hint">

                    Choose how HireHub looks on your device.

                </p>

                <div className="theme-options">

                    {

                        ["light", "dark", "system"].map((option) => (

                            <button

                                key={option}

                                type="button"

                                className={`theme-option ${theme === option ? "selected" : ""}`}

                                onClick={() => handleThemeChange(option)}

                            >

                                {option.charAt(0).toUpperCase() + option.slice(1)}

                            </button>

                        ))

                    }

                </div>

            </div>

        )

    }

    {/* Privacy */}

    <div

        className="accordion-header"

        onClick={() => toggleSection("privacy")}

    >

        <div className="accordion-title">

            <Shield size={20}/>

            <span>

                Privacy

            </span>

        </div>

        {

            activeSection==="privacy"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>

        }

    </div>

    {

        activeSection==="privacy" && (

            <div className="accordion-body">

                <div className="toggle-row">

                    <div>

                        <p className="toggle-label">

                            {

                                isRecruiter ?

                                "Show recruiter profile publicly"

                                :

                                "Show my profile to recruiters"

                            }

                        </p>

                        <p className="toggle-desc">

                            {

                                isRecruiter ?

                                "Your name and company appear on job listings you post."

                                :

                                "Recruiters can view your profile when you apply to a job."

                            }

                        </p>

                    </div>

                    <button

                        type="button"

                        className={`toggle-switch ${privacy.profile_visible ? "on" : ""}`}

                        onClick={() =>

                            setPrivacy({

                                ...privacy,

                                profile_visible: !privacy.profile_visible

                            })

                        }

                    >

                        <span className="toggle-knob" />

                    </button>

                </div>

            </div>

        )

    }

    {/* Danger Zone */}

    <div

        className="accordion-header danger"

        onClick={() => toggleSection("danger")}

    >

        <div className="accordion-title">

            <TriangleAlert size={20}/>

            <span>

                Danger Zone

            </span>

        </div>

        {

            activeSection==="danger"

            ?

            <ChevronUp/>

            :

            <ChevronDown/>

        }

    </div>

    {

        activeSection==="danger" && (

            <div className="accordion-body">

                <p className="settings-hint danger-text">

                    Deleting your account is permanent and cannot be undone.
                    All your {isRecruiter ? "job postings, companies, and applicant data" : "applications and saved jobs"} will be removed.

                </p>

                <button

                    className="danger-btn"

                    onClick={handleDeleteAccount}

                >

                    Delete Account

                </button>

            </div>

        )

    }

</div>
        
</div>
     ); }
     

export default AccountSettings;
