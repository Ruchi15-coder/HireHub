import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import axios from "axios"
import { MailCheck, ArrowLeft } from "lucide-react"
import "../styles/auth.css"

function VerifyEmail() {

    const navigate = useNavigate()
    const location = useLocation()

    const email = location.state?.email

    const [otp, setOtp] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")

    const [resendCooldown, setResendCooldown] = useState(30)
    const [resending, setResending] = useState(false)

    useEffect(() => {

        // This screen only makes sense right after registration —
        // if someone lands here directly, send them to register instead.
        if (!email) {
            navigate("/register")
        }

    }, [email, navigate])

    useEffect(() => {

        if (resendCooldown <= 0) return

        const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
        return () => clearTimeout(timer)

    }, [resendCooldown])

    const handleResend = async () => {

        setResending(true)

        try {

            await axios.post(
                "http://127.0.0.1:8000/api/verify-email/resend-otp/",
                { email }
            )

            setResendCooldown(30)

        }

        catch (err) {

            console.log(err.response)

        }

        finally {

            setResending(false)

        }

    }

    const handleVerify = async () => {

        if (otp.length !== 6) {
            setError("Enter the 6-digit code sent to your email.")
            return
        }

        setError("")
        setSubmitting(true)

        try {

            await axios.post(
                "http://127.0.0.1:8000/api/verify-email/",
                { email, otp }
            )

            alert("Email verified! You can now log in.")
            navigate("/login")

        }

        catch (err) {

            console.log(err.response)
            setError(err.response?.data?.detail || "Invalid or expired OTP.")

        }

        finally {

            setSubmitting(false)

        }

    }

    if (!email) return null

    return (

        <div className="auth-page">

            <div className="auth-card">

                <Link to="/register" className="auth-back-link">
                    <ArrowLeft size={16} />
                    Back
                </Link>

                <div className="auth-icon-badge">
                    <MailCheck size={22} />
                </div>

                <h1 className="auth-title">Verify Your Email</h1>

                <p className="auth-subtitle">
                    We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.
                </p>

                <div className="auth-field">
                    <label>One-Time Code</label>
                    <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="••••••"
                        className="auth-otp-input"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    />
                </div>

                {error && <p className="auth-error">{error}</p>}

                <button
                    className="auth-primary-btn"
                    onClick={handleVerify}
                    disabled={submitting}
                >
                    {submitting ? "Verifying…" : "Verify Email"}
                </button>

                <button
                    className="auth-secondary-link"
                    onClick={handleResend}
                    disabled={resendCooldown > 0 || resending}
                    type="button"
                >
                    {resendCooldown > 0
                        ? `Resend code in ${resendCooldown}s`
                        : resending
                            ? "Resending…"
                            : "Resend code"}
                </button>

            </div>

        </div>

    )
}

export default VerifyEmail
