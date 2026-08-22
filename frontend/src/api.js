import axios from "axios"

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"

const api = axios.create({
    baseURL
})

// Request interceptor: attach the access token to every outgoing request.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access")
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Response interceptor: on a 401, try refreshing the access token once,
// then retry the original request transparently ("silent refresh").
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config

        // Only attempt refresh on a 401, and only once per request
        // (the _retry flag prevents an infinite loop).
        if (
            error.response &&
            error.response.status === 401 &&
            !originalRequest._retry
        ) {
            originalRequest._retry = true

            const refresh = localStorage.getItem("refresh")

            // No refresh token -> can't recover; send user to login.
            if (!refresh) {
                localStorage.clear()
                window.location.href = "/login"
                return Promise.reject(error)
            }

            try {
                // Use a bare axios call (not `api`) so this request itself
                // doesn't get intercepted and loop.
                const res = await axios.post(
                    `${baseURL}/api/token/refresh/`,
                    { refresh }
                )

                const newAccess = res.data.access
                localStorage.setItem("access", newAccess)

                // Update the failed request with the new token and retry it.
                originalRequest.headers.Authorization = `Bearer ${newAccess}`
                return api(originalRequest)
            } catch (refreshError) {
                // Refresh failed (expired/invalid) -> force re-login.
                localStorage.clear()
                window.location.href = "/login"
                return Promise.reject(refreshError)
            }
        }

        return Promise.reject(error)
    }
)

export { baseURL }
export default api