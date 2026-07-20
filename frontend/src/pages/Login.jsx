import { useState } from "react"
import axios from "axios"
import { useNavigate, Link } from "react-router-dom"
import "../styles/login.css"

function Login() {

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const navigate = useNavigate()

    const handleLogin = async (e) => {

        e.preventDefault()

        try {

            // Login API
            const response = await axios.post(
                "http://127.0.0.1:8000/api/login/",
                {
                    username,
                    password
                }
            )

            // Store Tokens
            localStorage.setItem(
                "access",
                response.data.access
            )

            localStorage.setItem(
                "refresh",
                response.data.refresh
            )

            // Fetch Profile
            const profileResponse = await axios.get(
                "http://127.0.0.1:8000/api/pprofile/",
                {
                    headers: {
                        Authorization:
                            `Bearer ${response.data.access}`
                    }
                }
            )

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

            alert("Invalid Credentials")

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
