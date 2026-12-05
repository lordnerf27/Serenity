import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const AVATAR_EMOJIS = [
  '🌿', '🌊', '🌸', '🍃', '☀️', '🌙', '🦋', '🐚',
  '🌻', '✨', '🕊️', '🌈', '💎', '🎯', '🔥', '🌺',
]

export { AVATAR_EMOJIS }

export function useProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async () => {
    if (!supabase || !user) { setLoading(false); return }
    setLoading(true)

    const { data, error } = await supabase
      .from('profiles')
      .select('display_name, avatar_emoji')
      .eq('id', user.id)
      .single()

    if (!error && data) {
      setProfile(data)
    }
    setLoading(false)
  }, [user])

  useEffect(() => { fetchProfile() }, [fetchProfile])

  const updateProfile = useCallback(async (updates) => {
    if (!supabase || !user) return { error: 'Not authenticated' }

    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', user.id)

    if (!error) {
      setProfile(prev => ({ ...prev, ...updates }))
    }
    return { error }
  }, [user])

  const displayName = profile?.display_name || user?.email?.split('@')[0] || 'there'
  const avatarEmoji = profile?.avatar_emoji || '🌿'

  return { profile, loading, displayName, avatarEmoji, updateProfile, refetch: fetchProfile }
}
