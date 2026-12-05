import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useProfile, AVATAR_EMOJIS } from '../hooks/useProfile'
import { useReminder } from '../hooks/useReminder'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { ArrowLeft, Bell, BellOff, LogOut, User, Heart } from 'lucide-react'

export default function Settings() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { displayName, avatarEmoji, updateProfile } = useProfile()
  const { enabled, time, permission, toggleReminder, updateTime } = useReminder()

  const [name, setName] = useState(displayName)
  const [emoji, setEmoji] = useState(avatarEmoji)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const hasChanges = name !== displayName || emoji !== avatarEmoji

  const handleSave = async () => {
    if (!hasChanges) return
    setSaving(true)
    const updates = {}
    if (name !== displayName) updates.display_name = name.trim() || null
    if (emoji !== avatarEmoji) updates.avatar_emoji = emoji
    await updateProfile(updates)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="px-5 pt-14 pb-8 safe-top">
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-2xl bg-white shadow-soft flex items-center justify-center active:opacity-60"
        >
          <ArrowLeft size={17} className="text-stone-600" />
        </button>
        <h1 className="text-2xl font-semibold text-stone-800 tracking-tight">Settings</h1>
      </div>

      {/* Profile section */}
      <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-3">Profile</p>
      <Card className="mb-6">
        {/* Avatar emoji picker */}
        <div className="flex flex-col items-center mb-5">
          <div className="w-20 h-20 rounded-full bg-sage-300/20 flex items-center justify-center mb-3">
            <span className="text-4xl">{emoji}</span>
          </div>
          <p className="text-xs text-stone-400 mb-3">Pick your avatar</p>
          <div className="flex flex-wrap justify-center gap-2">
            {AVATAR_EMOJIS.map(e => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-xl transition-all
                  ${emoji === e ? 'bg-sage-400 scale-110 shadow-soft' : 'bg-cream-100 active:scale-95'}`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Display name */}
        <Input
          label="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="What should we call you?"
          maxLength={30}
        />

        {/* Save button */}
        {hasChanges && (
          <Button onClick={handleSave} disabled={saving} className="mt-4">
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        )}
        {saved && (
          <p className="text-xs text-sage-500 text-center mt-2 font-medium">Saved!</p>
        )}
      </Card>

      {/* Reminders section */}
      <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-3">Reminders</p>
      <Card className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${enabled ? 'bg-sage-300/20' : 'bg-stone-50'}`}>
              {enabled
                ? <Bell size={17} className="text-sage-500" strokeWidth={1.5} />
                : <BellOff size={17} className="text-stone-300" strokeWidth={1.5} />
              }
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-800">Daily reminder</p>
              <p className="text-[10px] text-stone-400 mt-0.5">
                {enabled ? `Set for ${time}` : 'Get a gentle nudge to meditate'}
              </p>
            </div>
          </div>

          <button
            onClick={() => toggleReminder(!enabled)}
            className={`w-11 h-6 rounded-full transition-colors relative ${enabled ? 'bg-sage-400' : 'bg-stone-200'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow-sm absolute top-0.5 transition-all ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        {enabled && (
          <div className="flex items-center gap-3 pt-3 border-t border-stone-50">
            <label className="text-xs text-stone-400 flex-shrink-0">Remind me at</label>
            <input
              type="time"
              value={time}
              onChange={(e) => updateTime(e.target.value)}
              className="flex-1 text-sm text-stone-700 font-medium bg-cream-50 rounded-xl px-3 py-2 border border-stone-100 outline-none focus:border-sage-300 transition-colors"
            />
          </div>
        )}

        {permission === 'denied' && (
          <p className="text-[10px] text-red-400 mt-2">
            Notifications are blocked. Enable them in your browser settings.
          </p>
        )}
      </Card>

      {/* Account section */}
      <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-3">Account</p>
      <Card className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-2xl bg-cream-100 flex items-center justify-center">
            <User size={17} className="text-stone-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-stone-700 truncate">{user?.email}</p>
            <p className="text-[10px] text-stone-400">Email address</p>
          </div>
        </div>

        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 py-3 px-1 rounded-2xl text-left active:opacity-60 transition-opacity"
        >
          <div className="w-9 h-9 rounded-2xl bg-red-50 flex items-center justify-center">
            <LogOut size={15} className="text-red-400" strokeWidth={1.5} />
          </div>
          <span className="text-sm font-medium text-red-400">Sign out</span>
        </button>
      </Card>

      {/* App info */}
      <div className="flex flex-col items-center gap-1 mt-4">
        <div className="flex items-center gap-1.5 text-stone-300">
          <Heart size={12} strokeWidth={1.5} />
          <span className="text-[10px] font-medium">Serenity v0.1.0</span>
        </div>
      </div>
    </div>
  )
}
