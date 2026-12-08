import { useState, useEffect, useRef } from "react"
import api from "../api"
import { Bell } from "lucide-react"
import "../styles/notifications.css"

function NotificationBell() {

    const [notifications, setNotifications] = useState([])
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(true)

    const dropdownRef = useRef(null)

    const fetchNotifications = async () => {

        const isLoggedIn = localStorage.getItem("username")

        // Not logged in — nothing to fetch, fail quietly.
       if (!isLoggedIn)  {
            setLoading(false)
            return
        }

        try {

            const response = await api.get(
                `/api/jobs/notifications/`,
                
            )

            setNotifications(response.data)

        }

        catch (error) {

            console.log(error)

        }

        finally {

            setLoading(false)

        }

    }

    useEffect(() => {

        fetchNotifications()

        // Simple polling every 30s so new notifications show up without
        // needing a full page refresh. Swap for websockets later if you
        // want instant delivery instead.
        const interval = setInterval(fetchNotifications, 30000)

        return () => clearInterval(interval)

    }, [])

    // Close the dropdown when clicking outside it
    useEffect(() => {

        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)

    }, [])

    const unreadCount = notifications.filter((n) => !n.is_read).length

    const markAsRead = async (id) => {

        const token = localStorage.getItem("access")

        try {

            await api.patch(
                `/api/jobs/notifications/${id}/read/`,
                
            )

            setNotifications(
                notifications.map((n) =>
                    n.id === id ? { ...n, is_read: true } : n
                )
            )

        }

        catch (error) {

            console.log(error)

        }

    }

    const markAllRead = async () => {

        const token = localStorage.getItem("access")

        try {

            await api.post(
                `/api/jobs/notifications/mark-all-read/`,
                )

            setNotifications(
                notifications.map((n) => ({ ...n, is_read: true }))
            )

        }

        catch (error) {

            console.log(error)

        }

    }

    const formatTime = (dateString) => {

        const date = new Date(dateString)
        const now = new Date()
        const diffMs = now - date
        const diffMins = Math.floor(diffMs / 60000)

        if (diffMins < 1) return "Just now"
        if (diffMins < 60) return `${diffMins}m ago`

        const diffHours = Math.floor(diffMins / 60)
        if (diffHours < 24) return `${diffHours}h ago`

        const diffDays = Math.floor(diffHours / 24)
        if (diffDays < 7) return `${diffDays}d ago`

        return date.toLocaleDateString()

    }

    return (

        <div className="notification-bell-wrap" ref={dropdownRef}>

            <button
                className="notification-bell-btn"
                onClick={() => setOpen(!open)}
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="notification-badge">
                        {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                )}
            </button>

            {open && (

                <div className="notification-dropdown">

                    <div className="notification-dropdown-header">
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                            <button
                                className="notification-mark-all"
                                onClick={markAllRead}
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="notification-list">

                        {

                            loading ? (

                                <div className="notification-empty">Loading…</div>

                            ) : notifications.length === 0 ? (

                                <div className="notification-empty">
                                    No notifications yet.
                                </div>

                            ) : (

                                notifications.map((n) => (

                                    <div
                                        key={n.id}
                                        className={`notification-item ${n.is_read ? "" : "unread"}`}
                                        onClick={() => !n.is_read && markAsRead(n.id)}
                                    >
                                        <p className="notification-message">{n.message}</p>
                                        <span className="notification-time">
                                            {formatTime(n.created_at)}
                                        </span>
                                    </div>

                                ))

                            )

                        }

                    </div>

                </div>

            )}

        </div>

    )
}

export default NotificationBell
