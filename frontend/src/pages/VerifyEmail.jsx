import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import api from "../api"
import { MailCheck, ArrowLeft } from "lucide-react"
import "../styles/auth.css"

// Must match RESEND_COOLDOWN_SECONDS on the server
const RESEND_COOLDOWN = 60

function VerifyEmail() {

    const navigate = useNavigate()
    const location = useLocation()

    // Coming from Register, we already know the email.
    // Coming from Login or a bookmark, the user types it in.
    const emailFromRegister = location.state?.email || ""
    // Register tells us if the email actually went out
    const emailSent = location.state?.emailSent !== false

    const [email, setEmail] = useState(emailFromRegister)
    const [otp, setOtp] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")
    const [message, setMessage] = useState("")

    // Only wait if a code was just created at registration
    const [resendCooldown, setResendCooldown] = useState(emailFromRegister ? RESEND_COOLDOWN : 0)
    const [resending, setResending] = useState(false)

    useEffect(() => {

        if (resendCooldown <= 0) return

        const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000)
        return () => clearTimeout(timer)

    }, [resendCooldown])

    const handleResend = async () => {

        if (!email) {
            setError("Enter your email first.")
            return
        }

        setError("")
        setMessage("")
        setResending(true)

        try {

            await api.post(
                "/api/verify-email/resend-otp/",
                { email }
            )

            setMessage(`A new code has been sent to ${email}.`)
            setResendCooldown(RESEND_COOLDOWN)

        }

        catch (err) {

            // Show the server's reason: unknown email, wait N seconds, or email failed
            setError(err.response?.data?.detail || "Couldn't resend the code. Please try again.")

        }

        finally {

            setResending(false)

        }

    }

    const handleVerify = async () => {

        if (!email) {
            setError("Enter your email.")
            return
        }

        if (otp.length !== 6) {
            setError("Enter the 6-digit code sent to your email.")
            return
        }

        setError("")
        setMessage("")
        setSubmitting(true)

        try {

            await api.post(
                "/api/verify-email/",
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

    return (

        <div className="auth-page">

            <div className="auth-card">

                <Link to={emailFromRegister ? "/register" : "/login"} className="auth-back-link">
                    <ArrowLeft size={16} />
                    Back
                </Link>

                <div className="auth-icon-badge">
                    <MailCheck size={22} />
                </div>

                <h1 className="auth-title">Verify Your Email</h1>

                {emailFromRegister && emailSent && (
                    <p className="auth-subtitle">
                        We sent a 6-digit code to <strong>{email}</strong>. It expires in 10 minutes.
                    </p>
                )}

                {emailFromRegister && !emailSent && (
                    <p className="auth-error">
                        Your account was created, but we couldn't send the code to {email}.
                        Wait for the timer, then click Resend code.
                    </p>
                )}

                {!emailFromRegister && (
                    <>
                        <p className="auth-subtitle">
                            Enter your email and click Resend code to get a new 6-digit code.
                        </p>

                        <div className="auth-field">
                            <label>Email</label>
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value.trim())}
                            />
                        </div>
                    </>
                )}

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
                {message && <p className="auth-subtitle">{message}</p>}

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