import { Navigate } from "react-router-dom"

function ProtectedRoutes({ children }) {

    const isLoggedIn =
        localStorage.getItem("username")

    if (!isLoggedIn) {
        return <Navigate to="/login" replace/>
    }

    return children
}

export default ProtectedRoutes