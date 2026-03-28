import { create } from 'zustand'
import { authAPI } from '../api/client'

interface User {
    id: number
    email: string
    role: string
}

interface AuthState {
    user: User | null
    isAuthenticated: boolean
    loading: boolean
    login: (email: string, password: string) => Promise<void>
    register: (email: string, password: string, consent: boolean) => Promise<void>
    logout: () => void
    loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: !!localStorage.getItem('access_token'),
    loading: false,

    login: async (email, password) => {
        set({ loading: true })
        try {
            const { data } = await authAPI.login(email, password)
            localStorage.setItem('access_token', data.access_token)
            localStorage.setItem('refresh_token', data.refresh_token)
            const me = await authAPI.me()
            set({ user: me.data, isAuthenticated: true })
        } finally {
            set({ loading: false })
        }
    },

    register: async (email, password, consent) => {
        set({ loading: true })
        try {
            const { data } = await authAPI.register(email, password, consent)
            localStorage.setItem('access_token', data.access_token)
            localStorage.setItem('refresh_token', data.refresh_token)
            const me = await authAPI.me()
            set({ user: me.data, isAuthenticated: true })
        } finally {
            set({ loading: false })
        }
    },

    logout: () => {
        localStorage.clear()
        set({ user: null, isAuthenticated: false })
    },

    loadUser: async () => {
        const token = localStorage.getItem('access_token')
        if (!token) return
        try {
            const { data } = await authAPI.me()
            set({ user: data, isAuthenticated: true })
        } catch {
            localStorage.clear()
            set({ user: null, isAuthenticated: false })
        }
    },
}))
