import { useState } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import axios from "axios"
import { Mail, ArrowLeft } from "lucide-react"
import "../styles/auth.css"

function maskEmail(email) {
    const [local, domain] = email.split("@")
    if (!domain) return email

    const visible = local.slice(0, 2)
    const masked = visible + "*".repeat(Math.max(local.length - 2, 2))

    return `${masked}@${domain}`
}

function ForgotPassword() {

    const navigate = useNavigate()
    const location = useLocation()

    // If the user typed an email on the login page before clicking
    // "Forgot Password?", it's carried here via router state — so we
    // never make them type it again.
    const [knownEmail, setKnownEmail] = useState(location.state?.email || "")
    const [useDifferentEmail, setUseDifferentEmail] = useState(!location.state?.email)

    const [emailInput, setEmailInput] = useState("")
    const [sending, setSending] = useState(false)
    const [error, setError] = useState("")

    const handleSendOtp = async () => {

        const email = knownEmail && !useDifferentEmail ? knownEmail : emailInput

        if (!email || !email.includes("@")) {
            setError("Please enter a valid email address.")
            return
        }

        setError("")
        setSending(true)

        try {

            await axios.post(
                "http://127.0.0.1:8000/api/forgot-password/request-otp/",
                { email }
            )

            navigate("/reset-password", { state: { email } })

        }

        catch (error) {

            console.log(error.response)

            if (error.response?.status === 404) {
                setError(error.response.data.detail)
            } else {
                setError("Something went wrong. Please try again.")
            }

        }

        finally {

            setSending(false)

        }

    }

    const showMasked = knownEmail && !useDifferentEmail

    return (

        <div className="auth-page">

            <div className="auth-card">

                <Link to="/login" className="auth-back-link">
                    <ArrowLeft size={16} />
                    Back to login
                </Link>

                <div className="auth-icon-badge">
                    <Mail size={22} />
                </div>

                <h1 className="auth-title">Forgot Password</h1>

                {

                    showMasked ? (

                        <>
                            <p className="auth-subtitle">
                                We'll send a one-time code to your registered email:
                            </p>

                            <div className="auth-masked-email">
                                {maskEmail(knownEmail)}
                            </div>

                            <button
                                className="auth-secondary-link"
                                onClick={() => setUseDifferentEmail(true)}
                                type="button"
                            >
                                Not you? Use a different email
                            </button>
                        </>

                    ) : (

                        <>
                            <p className="auth-subtitle">
                                Enter your registered email and we'll send you a one-time code.
                            </p>

                            <div className="auth-field">
                                <label>Email</label>
                                <input
                                    type="email"
                                    placeholder="you@example.com"
                                    value={emailInput}
                                    onChange={(e) => setEmailInput(e.target.value)}
                                />
                            </div>
                        </>

                    )

                }

                {error && <p className="auth-error">{error}</p>}

                <button
                    className="auth-primary-btn"
                    onClick={handleSendOtp}
                    disabled={sending}
                >
                    {sending ? "Sending…" : "Send OTP"}
                </button>

            </div>

        </div>

    )
}

export default ForgotPassword
