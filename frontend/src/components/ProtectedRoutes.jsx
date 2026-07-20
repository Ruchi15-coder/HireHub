import { Navigate } from "react-router-dom"

function ProtectedRoutes({ children }) {

    const token =
        localStorage.getItem("access")

    if (!token) {
        return <Navigate to="/login" />
    }

    return children
}

export default ProtectedRoutes