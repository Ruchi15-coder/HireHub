import { useState, useEffect } from "react"
import { useNavigate, useLocation, Link } from "react-router-dom"
import axios from "axios"
import { KeyRound, ArrowLeft } from "lucide-react"
import "../styles/auth.css"

function ResetPassword() {

    const navigate = useNavigate()
    const location = useLocation()

    const email = location.state?.email

    const [otp, setOtp] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")

    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState("")

    const [resendCooldown, setResendCooldown] = useState(30)
    const [resending, setResending] = useState(false)

    useEffect(() => {

        // Guard: this screen only makes sense if we arrived here with an
        // email from the Forgot Password step.
        if (!email) {
            navigate("/forgot-password")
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
                "http://127.0.0.1:8000/api/forgot-password/request-otp/",
                { email }
            )

            setResendCooldown(30)

        }

        catch (error) {

            console.log(error.response)

        }

        finally {

            setResending(false)

        }

    }

    const handleReset = async () => {

        if (otp.length !== 6) {
            setError("Enter the 6-digit code sent to your email.")
            return
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.")
            return
        }

        setError("")
        setSubmitting(true)

        try {

            await axios.post(
                "http://127.0.0.1:8000/api/forgot-password/verify-otp/",
                {
                    email,
                    otp,
                    new_password: newPassword
                }
            )

            alert("Password reset successfully. Please log in with your new password.")
            navigate("/login")

        }

        catch (err) {

            console.log(err.response)

            const data = err.response?.data

            let message = "Something went wrong. Please try again."

            if (data) {

                if (data.detail) {
                    message = data.detail
                }

                else {
                    const fieldErrors = Object.values(data).flat()
                    if (fieldErrors.length > 0) message = fieldErrors.join("\n")
                }

            }

            setError(message)

        }

        finally {

            setSubmitting(false)

        }

    }

    if (!email) return null

    return (

        <div className="auth-page">

            <div className="auth-card">

                <Link to="/forgot-password" className="auth-back-link">
                    <ArrowLeft size={16} />
                    Back
                </Link>

                <div className="auth-icon-badge">
                    <KeyRound size={22} />
                </div>

                <h1 className="auth-title">Enter OTP</h1>

                <p className="auth-subtitle">
                    We sent a 6-digit code to your registered email. It expires in 10 minutes.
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

                <div className="auth-field">
                    <label>New Password</label>
                    <input
                        type="password"
                        placeholder="At least 8 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                </div>

                <div className="auth-field">
                    <label>Confirm New Password</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </div>

                {error && <p className="auth-error">{error}</p>}

                <button
                    className="auth-primary-btn"
                    onClick={handleReset}
                    disabled={submitting}
                >
                    {submitting ? "Resetting…" : "Reset Password"}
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

export default ResetPassword
