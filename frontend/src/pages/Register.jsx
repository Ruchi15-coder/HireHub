import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../api"
import "../styles/register.css"

function Register() {

    const navigate = useNavigate()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [role, setRole] = useState("job_seeker")

    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    const handleRegister = async (e) => {

        e.preventDefault()

        if (password !== confirmPassword) {

            setError("Passwords do not match.")
            return

        }

        setError("")
        setLoading(true)

        try {

                        const response = await api.post(
                "/api/register/",
                {
                    username,
                    email,
                    password,
                    role
                }
            )

            navigate("/verify-email", {
                state: { email, emailSent: response.data.email_sent }
            })

        }

        catch (error) {

            console.log(error)

            if (error.response) {

                const data = error.response.data

                if (typeof data === "object") {

                    const message = Object.values(data)
                        .flat()
                        .join(" ")

                    setError(message)

                }

                else {

                    setError(data)

                }

            }

            else {

                setError("Something went wrong.")

            }

        }

        finally {

            setLoading(false)

        }

    }

    return (

        <div className="register-container">

            <div className="register-card">

                <h1>HireHub</h1>

                <p>Create your account</p>

                <form onSubmit={handleRegister}>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) =>
                            setUsername(e.target.value)
                        }
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        required
                    />

                    <div className="password-box">

                        <input
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            required
                        />

                        <button
                            type="button"
                            className="eye-btn"
                            onClick={() =>
                                setShowPassword(!showPassword)
                            }
                        >
                            {showPassword ? "🙈" : "👁"}
                        </button>

                    </div>

                    <div className="password-box">

                        <input
                            type={
                                showConfirmPassword
                                    ? "text"
                                    : "password"
                            }
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            required
                        />

                        <button
                            type="button"
                            className="eye-btn"
                            onClick={() =>
                                setShowConfirmPassword(
                                    !showConfirmPassword
                                )
                            }
                        >
                            {showConfirmPassword ? "🙈" : "👁"}
                        </button>

                    </div>

                    <div className="role-selection">

                        <label>

                            <input
                                type="radio"
                                value="job_seeker"
                                checked={
                                    role === "job_seeker"
                                }
                                onChange={(e) =>
                                    setRole(e.target.value)
                                }
                            />

                            Job Seeker

                        </label>

                        <label>

                            <input
                                type="radio"
                                value="recruiter"
                                checked={
                                    role === "recruiter"
                                }
                                onChange={(e) =>
                                    setRole(e.target.value)
                                }
                            />

                            Recruiter

                        </label>

                    </div>

                    {

                        error &&

                        <p className="error-text">

                            {error}

                        </p>

                    }

                    <button
                        type="submit"
                        disabled={loading}
                    >

                        {

                            loading
                                ? "Creating Account..."
                                : "Register"

                        }

                    </button>

                    <p className="login-link">

                        Already have an account?{" "}

                        <Link to="/login">

                            Login

                        </Link>

                    </p>

                </form>

            </div>

        </div>

    )

}

export default Register