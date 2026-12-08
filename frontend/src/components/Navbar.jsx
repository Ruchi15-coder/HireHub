import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { setAccessToken } from "../api";
import {
    User,
    Menu,
    History,
    Settings,
    CircleHelp,
    LogOut
} from "lucide-react";

import NotificationBell from "../pages/NotificationBell";
import "../styles/Navbar.css";

function Navbar() {

    
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    const token = username;
    

    const [menuOpen, setMenuOpen] = useState(false);

    const navigate = useNavigate();

    const handleLogout = async () => {
    try {
        // Only the server can delete the httpOnly refresh cookie
        await api.post("/api/logout/");
    } catch (error) {
        console.log("Logout request failed:", error);
    } finally {
        // finally runs whether the request worked or not
        setAccessToken(null);
        localStorage.removeItem("access");
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("profile_photo");
        setMenuOpen(false);
        navigate("/login");
    }
};

    return (

        <nav className="navbar">

            <Link
                to="/"
                className="logo"
            >
                HireHub
            </Link>

            <div className="nav-links">

                <Link to="/">
                    Home
                </Link>

                <Link to="/jobs">
                    Jobs
                </Link>

                {

                    token &&
                    role === "job_seeker" &&

                    <Link to="/my-applications">

                        My Applications

                    </Link>

                }

                {

                    token &&
                    role === "recruiter" &&

                    <Link to="/dashboard">

                        Dashboard

                    </Link>

                }

            </div>

            {

                !token ?

                (

                    <div className="guest-links">

                        <Link to="/login">

                            Login

                        </Link>

                        <Link to="/register">

                            Register

                        </Link>

                    </div>

                )

                :

                (

                    <div className="navbar-actions">

                        <NotificationBell />

                        <button className="icon-btn">

                            <User size={21} />

                        </button>

                        <button

                            className="icon-btn"

                            onClick={() =>
                                setMenuOpen(!menuOpen)
                            }

                        >

                            <Menu size={23} />

                        </button>

                    </div>

                )

            }

            {

                menuOpen && token && (

                    <div className="profile-dropdown">

                        <div className="profile-top">

                            <div className="avatar">

                                <User size={28} />

                            </div>

                            <div>

                                <h4>

                                    {username}

                                </h4>

                                <p>

                                    {role}

                                </p>

                                <Link

                                    to="/profile"

                                    className="view-profile"

                                    onClick={() => setMenuOpen(false)}

                                >

                                    View Profile →

                                </Link>

                            </div>

                        </div>

                        <hr />

                        <Link

                            to="/activity"

                            className="dropdown-item"

                            onClick={() => setMenuOpen(false)}

                        >

                            <History size={18} />

                            Activity History

                        </Link>

                        <Link

                            to="/settings"

                            className="dropdown-item"

                            onClick={() => setMenuOpen(false)}

                        >

                            <Settings size={18} />

                            Account Settings

                        </Link>

                        <Link

                            to="/help"

                            className="dropdown-item"

                            onClick={() => setMenuOpen(false)}

                        >

                            <CircleHelp size={18} />

                            Help & Support

                        </Link>

                        <hr />

                        <button

                            className="logout-dropdown"

                            onClick={handleLogout}

                        >

                            <LogOut size={18} />

                            Logout

                        </button>

                    </div>

                )

            }

        </nav>

    );

}

export default Navbar;
