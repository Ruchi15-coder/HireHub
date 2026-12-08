import { useEffect, useState } from "react"
import axios from "axios"
import { baseURL, setAccessToken } from "./api"
import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import Jobs from "./pages/Jobs"
import Login from "./pages/Login"
import Register from "./pages/Register"
import JobDetail from "./pages/JobDetail"
import MyApplications from "./pages/MyApplications"
import Profile from "./pages/Profile"
import ProtectedRoutes from "./components/ProtectedRoutes"
import MyJobs from "./pages/MyJobs"
import Applicants from "./pages/Applicants"
import CreateJob from "./pages/CreateJob"
import EditJob from "./pages/EditJob"
import Dashboard from "./pages/Dashboard"
import MyCompanies from "./pages/MyCompanies"
import CreateCompany from "./pages/CreateCompany"
import CompanyDetail from "./pages/CompanyDetail"
import EditCompany from "./pages/EditCompany"
import AccountSettings from "./pages/AccountSettings"

import UserProfile from "./pages/UserProfile"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import VerifyEmail from "./pages/VerifyEmail"
import NotificationBell from "./pages/NotificationBell"
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom"

function App() {
        const [authReady, setAuthReady] = useState(() => !localStorage.getItem("username"))
        

    useEffect(() => {
        if (!localStorage.getItem("username")) return
        // On startup/r
        //eload the in-memory access token is empty.
        // If a refresh cookie exists, silently get a fresh access token.
        const restore = async () => {
            try {
                const res = await axios.post(
                    `${baseURL}/api/token/refresh/`,
                    {},
                    { withCredentials: true }
                )
                setAccessToken(res.data.access)
            } catch {
                // No valid cookie -> stay logged out; that's fine.
            } finally {
                setAuthReady(true)
            }
        }
        restore()
    }, [])

    // Don't render routes until we've tried to restore the session,
    // so ProtectedRoutes doesn't redirect during the brief startup gap.
    if (!authReady) {
    return <p style={{ textAlign: "center", marginTop: "40px" }}>Loading…</p>
}
    
    return (
        <>
            <Navbar />

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/jobs"
                    element={<Jobs />}
                />
                <Route
                    path="/my-applications"
                    element={
                        <ProtectedRoutes>
                            <MyApplications />
                        </ProtectedRoutes>
                    }
                />

                <Route
                    path="/jobs/:id"
                    element={<JobDetail />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />

                <Route
                    path="/verify-email"
                    element={<VerifyEmail />}
                />
                
                <Route
                    path="/profile"
                    element={ <ProtectedRoutes>
                            <Profile />
                        </ProtectedRoutes>
                    }
                />
                <Route
                path="/profile"
                element={<Profile />}
                />
                <Route
                path="/my-jobs"
                element={
                    <ProtectedRoutes>
                        <MyJobs />
                    </ProtectedRoutes>
                    }
                />
                <Route
                path="/jobs/:id/applicants"
                element={
                    <ProtectedRoutes>
                        <Applicants /> 
                </ProtectedRoutes> 
                } />
                
                <Route
                path="/create-job"
                element={
                <ProtectedRoutes>
                    <CreateJob />
                </ProtectedRoutes>
                }
                />
                <Route
                path="/edit-job/:id"
                element={
                <ProtectedRoutes>
                    <EditJob />
                </ProtectedRoutes>
                }
                />
                <Route

                path="/dashboard"

                element={<Dashboard />}

                />
                <Route
    path="/my-companies"
    element={<MyCompanies />}
/>
    <Route
    path="/create-company"
    element={
        <ProtectedRoutes>
            <CreateCompany />
        </ProtectedRoutes>
    }
/>
<Route

path="/companies/:id"

element={<CompanyDetail/>}

/>
<Route
    path="/edit-company/:id"
    element={<EditCompany/>}
/>
<Route
    path="/settings"
    element={<AccountSettings />}
/>
    <Route
    path="/settings/account"
    element={<Navigate to="/settings" replace />}
/>
    <Route

path="/users/:id"

element={<UserProfile/>}

/>
<Route
path="/notifications"
element= {<NotificationBell/>}
/>

            </Routes>
        </>
        
    )
}



export default App
