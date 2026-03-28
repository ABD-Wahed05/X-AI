import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

const api = axios.create({ baseURL: BASE })

// Attach access token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Auto-refresh on 401
api.interceptors.response.use(
    (r) => r,
    async (error) => {
        const orig = error.config
        if (error.response?.status === 401 && !orig._retry) {
            orig._retry = true
            try {
                const rt = localStorage.getItem('refresh_token')
                if (!rt) throw new Error('no refresh token')
                const { data } = await axios.post(`${BASE}/auth/refresh`, { refresh_token: rt })
                localStorage.setItem('access_token', data.access_token)
                localStorage.setItem('refresh_token', data.refresh_token)
                orig.headers.Authorization = `Bearer ${data.access_token}`
                return api(orig)
            } catch {
                localStorage.clear()
                window.location.href = '/login'
            }
        }
        return Promise.reject(error)
    }
)

export default api

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
    register: (email: string, password: string, consent: boolean) =>
        api.post('/auth/register', { email, password, consent }),
    login: (email: string, password: string) =>
        api.post('/auth/login', { email, password }),
    me: () => api.get('/auth/me'),
}

// ─── Survey ───────────────────────────────────────────────────────────────────
export const surveyAPI = {
    submit: (features: Record<string, number>) => api.post('/survey/submit', features),
    history: () => api.get('/survey/history'),
}

// ─── Predictions & Explanations ───────────────────────────────────────────────
export const predictionAPI = {
    get: (id: number) => api.get(`/predictions/${id}`),
    explain: (id: number) => api.get(`/explanations/${id}`),
    reportUrl: (id: number) => `${BASE}/reports/${id}/pdf`,
    downloadReport: (id: number) => api.get(`/reports/${id}/pdf`, { responseType: 'blob' }),
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
    metrics: () => api.get('/admin/metrics'),
    models: () => api.get('/admin/models'),
    promote: (version: string) => api.put(`/admin/models/${version}/promote`),
    retrain: () => api.post('/admin/models/retrain'),
}
