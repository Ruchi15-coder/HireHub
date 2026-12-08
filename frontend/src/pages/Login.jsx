import { useState } from "react"
import api from "../api"
import { useNavigate, Link } from "react-router-dom"
import "../styles/login.css"
import { setAccessToken } from "../api"  

function Login() {

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
   

    const navigate = useNavigate()

    const handleLogin = async (e) => {

        e.preventDefault()

         try {

            const response = await api.post(
                "/api/login/",
                {
                    username,
                    password
                }
            )

            // Store Tokens
            setAccessToken(response.data.access)

            
            // Fetch Profile
            const profileResponse = await api.get("/api/pprofile/")

            // Store User Info
            localStorage.setItem(
                "username",
                profileResponse.data.username
            )

            localStorage.setItem(
                "role",
                profileResponse.data.role
            )

            localStorage.setItem(
                "profile_photo",
                profileResponse.data.profile_photo || ""
            )

            alert("Login Successful!")

            navigate("/")
            window.location.reload()

        }

        catch (error) {
    console.log(error)

    // The server's reply lives in error.response.data
    const detail = error.response?.data?.detail
    // DRF sends "detail" as a string (401) or as a list (400)
    const message = Array.isArray(detail) ? detail[0] : detail

    alert(message || "Login failed. Please try again.")
        // An unverified account can't log in yet: take the user to verify it
    if (message?.includes("not verified")) {
        navigate("/verify-email")
    }
}

    }

   return (
    <div className="register-container">

        <div className="register-card">

            <h1>HireHub</h1>

            <p>Welcome Back</p>

            <form onSubmit={handleLogin}>

                <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <Link to="/forgot-password" className="forgot-password-link">
                    Forgot Password?
                </Link>

                <button type="submit">
                    Login
                </button>

            </form>

        </div>

    </div>
)
}

export default Login
