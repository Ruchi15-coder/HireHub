import axios from "axios"

const baseURL = import.meta.env.VITE_API_BASE_URL ||  "http://localhost:8000"

// Access token lives here, in memory only — NOT in localStorage.
// Cleared automatically when the tab closes or reloads (cookie restores it).
let accessToken = null

export const setAccessToken = (token) => { accessToken = token }
export const getAccessToken = () => accessToken

const api = axios.create({
    baseURL,
    withCredentials: true,   // send/receive cookies (the httpOnly refresh cookie)
})

// Request interceptor: attach the in-memory access token.
api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
})

// Response interceptor: on 401, refresh using the cookie, then retry once.
// Response interceptor: on 401, refresh using the cookie, then retry once.
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        // A 401 from login means "wrong password", not "expired token":
        // only try a refresh for normal API calls
        const isAuthRequest =
            originalRequest.url.includes("/api/login/") ||
            originalRequest.url.includes("/token/refresh/")

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !isAuthRequest
        ) {
            originalRequest._retry = true
            try {
                const res = await axios.post(`${baseURL}/api/token/refresh/`, {}, { withCredentials: true })
                setAccessToken(res.data.access)
                originalRequest.headers.Authorization = `Bearer ${res.data.access}`
                return api(originalRequest)
            } catch (refreshError) {
                // The session is over (logged out, expired or password changed):
                // forget everything that says "logged in"
                setAccessToken(null)
                localStorage.removeItem("username")
                localStorage.removeItem("role")
                localStorage.removeItem("profile_photo")
                if (!window.location.pathname.includes("/login")) {
                    window.location.href = "/login"
                }
                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
)

export { baseURL }
export default api