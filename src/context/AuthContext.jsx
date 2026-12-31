import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { setErrorTrackingUser } from '../lib/sentry'
import { getProfile, updateProfile as updateProfileRequest } from '../lib/api/profiles'

const AuthContext = createContext(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Reported errors carry only the signed-in user's id (no email or phone).
  useEffect(() => {
    setErrorTrackingUser(user?.id ?? null)
  }, [user?.id])

  useEffect(() => {
    // Check active session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        loadProfile(session.user.id)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user)
        loadProfile(session.user.id)
      } else {
        setUser(null)
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const loadProfile = async (userId) => {
    try {
      const data = await getProfile(userId)
      setProfile(data)
    } catch (error) {
      console.error('Error loading profile:', error)
    }
  }

  const login = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) throw error

      setUser(data.user)
      await loadProfile(data.user.id)
      return data.user
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const register = async (email, password, fullName, companyName) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            company_name: companyName
          }
        }
      })

      if (error) throw error

      // If signUp returned a session (no email confirmation required), the
      // profiles row already exists (handle_new_user trigger) so we can set
      // company_name right away. If email confirmation is required there's
      // no session yet — the user can still set it later from Profile.
      if (data.session && companyName) {
        try {
          await updateProfileRequest(data.user.id, { company_name: companyName })
        } catch (profileError) {
          console.error('Error setting company name on signup:', profileError)
        }
      }

      // Note: User might need to verify email before being able to login
      // depending on your Supabase settings
      return data.user
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  }

  // Redirects the browser to Google; on return, supabase-js exchanges the
  // `?code=` for a session and onAuthStateChange picks it up. New users get a
  // profiles row from the handle_new_user trigger, same as email signup.
  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` }
    })
    if (error) {
      console.error('Google sign-in error:', error)
      throw error
    }
  }

  // Password reset uses Supabase's emailed one-time code (the "Reset password"
  // email template must render {{ .Token }}). A typed code works even when the
  // email is opened on another device/browser, unlike a PKCE reset link.
  const requestPasswordReset = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email)
    if (error) {
      console.error('Password reset request error:', error)
      throw error
    }
  }

  // Exchanges the emailed code for a session. Supabase verifies the code
  // server-side; on success the user is signed in.
  const verifyPasswordResetCode = async (email, code) => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' })
    if (error) {
      console.error('Password reset code error:', error)
      throw error
    }
    return data.user
  }

  // Requires an active session (from verifyPasswordResetCode).
  const setNewPassword = async (password) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      console.error('Set new password error:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      setUser(null)
      setProfile(null)
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  }

  const updateProfile = async (updates) => {
    try {
      const data = await updateProfileRequest(user.id, updates)
      setProfile(data)
      return data
    } catch (error) {
      console.error('Update profile error:', error)
      throw error
    }
  }

  const value = {
    user,
    profile,
    login,
    loginWithGoogle,
    requestPasswordReset,
    verifyPasswordResetCode,
    setNewPassword,
    register,
    logout,
    updateProfile,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
