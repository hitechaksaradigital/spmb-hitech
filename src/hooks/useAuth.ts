import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { UserRole } from '../types'

interface AuthUser {
  id: string
  email: string
  full_name: string | null
  role: UserRole | null
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchUserProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchUserProfile(session.user.id)
      } else {
        setUser(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', userId)
      .single()

    if (data && !error) {
      setUser(data)
    }
    setLoading(false)
  }

  const signIn = async (email: string, password: string, role: UserRole = 'siswa') => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signUp = async (email: string, password: string, fullName: string, noHp: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (data.user && !error) {
      await supabase.from('profiles').insert({
        id: data.user.id,
        email,
        full_name: fullName,
        no_hp: noHp,
        role: 'siswa',
      })
    }
    return { data, error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return { user, loading, signIn, signUp, signOut }
}

export function useUserProfile(profileId?: string) {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId) return

    supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single()
      .then(({ data }) => {
        setProfile(data)
        setLoading(false)
      })
  }, [profileId])

  return { profile, loading }
}