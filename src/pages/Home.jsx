import { useNavigate } from 'react-router-dom'
import { useProgress } from '../hooks/useProgress'
import { useProfile } from '../hooks/useProfile'
import Card from '../components/ui/Card'
import PWAInstallBanner from '../components/ui/PWAInstallBanner'
import { Wind, Moon, Sparkles, ChevronRight } from 'lucide-react'
import { dailyQuotes, meditationThemes } from '../data/content'

const sections = [
  {
    to: '/meditate',
    icon: Sparkles,
    bg: 'bg-violet-900/20',
    iconColor: 'text-violet-300',
    title: 'Guided Meditation',
    subtitle: 'Find your calm',
    count: '6 themes',
  },
  {
    to: '/breathe',
    icon: Wind,
    bg: 'bg-emerald-900/20',
    iconColor: 'text-emerald-300',
    title: 'Breathing',
    subtitle: 'Reset with your breath',
    count: '3 techniques',
  },
  {
    to: '/sleep',
    icon: Moon,
    bg: 'bg-indigo-900/20',
    iconColor: 'text-indigo-300',
    title: 'Sleep Sounds',
    subtitle: 'Drift off peacefully',
    count: '8 sounds',
  },
]

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Home() {
  const navigate = useNavigate()
  const { data: progressData } = useProgress()
  const { displayName, avatarEmoji } = useProfile()
  const quote = dailyQuotes[new Date().getDay() % dailyQuotes.length]

  const lastSession = progressData?.recentSessions?.[0] ?? null
  const lastTheme   = lastSession ? meditationThemes.find(t => t.id === lastSession.theme_id) : null

  return (
    <div className="px-5 pb-8 safe-top">
      {/* Header */}
      <div className="pt-14 mb-8 flex items-start justify-between">
        <div>
          <p className="text-stone-400 text-sm">{greeting()},</p>
          <h1 className="text-2xl font-semibold text-stone-800 tracking-tight capitalize mt-0.5">{displayName} 👋</h1>
        </div>
        <button
          onClick={() => navigate('/settings')}
          className="w-10 h-10 rounded-full bg-sage-300/30 flex items-center justify-center mt-1 active:opacity-60 transition-opacity"
        >
          <span className="text-lg">{avatarEmoji}</span>
        </button>
      </div>

      {/* Daily quote */}
      <div className="mb-8 bg-gradient-to-br from-sage-300/15 to-mist-300/15 rounded-3xl p-5 border border-sage-300/20">
        <p className="text-[10px] font-semibold text-sage-500 tracking-widest uppercase mb-2">Daily Reflection</p>
        <p className="text-stone-600 text-sm italic leading-relaxed">"{quote.text}"</p>
        <p className="text-stone-400 text-xs mt-2">— {quote.author}</p>
      </div>

      {/* Section title */}
      <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-3">
        What would you like to do?
      </p>

      {/* Main sections */}
      <div className="flex flex-col gap-3 mb-8">
        {sections.map(({ to, icon: Icon, bg, iconColor, title, subtitle, count }) => (
          <Card key={to} onClick={() => navigate(to)} className="flex items-center gap-4 py-4">
            <div className={`w-12 h-12 rounded-2xl ${bg} flex items-center justify-center flex-shrink-0`}>
              <Icon size={22} className={iconColor} strokeWidth={1.5} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-stone-800 text-sm">{title}</p>
              <p className="text-stone-400 text-xs mt-0.5">{subtitle}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-[10px] text-stone-400 font-medium">{count}</span>
              <ChevronRight size={16} className="text-stone-400" />
            </div>
          </Card>
        ))}
      </div>

      {/* Continue where you left off */}
      <p className="text-[10px] font-semibold text-stone-400 tracking-widest uppercase mb-3">
        Continue where you left off
      </p>
      {lastSession ? (
        <Card
          onClick={() => navigate(`/player/${lastSession.theme_id}/${lastSession.session_id}`)}
          className="flex items-center gap-4 py-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-sage-300/20 flex items-center justify-center flex-shrink-0 text-2xl">
            {lastTheme?.emoji ?? '🎧'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-stone-800 text-sm truncate">{lastSession.session_title}</p>
            <p className="text-stone-400 text-xs mt-0.5">{lastTheme?.title ?? 'Meditation'}</p>
          </div>
          <ChevronRight size={16} className="text-stone-400 flex-shrink-0" />
        </Card>
      ) : (
        <Card className="flex items-center gap-4 py-4 opacity-40">
          <div className="w-12 h-12 rounded-2xl bg-cream-200 flex items-center justify-center flex-shrink-0">
            <Sparkles size={20} className="text-stone-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-stone-600 text-sm">No recent sessions yet</p>
            <p className="text-stone-400 text-xs mt-0.5">Your history will appear here</p>
          </div>
        </Card>
      )}

      <PWAInstallBanner />
    </div>
  )
}
