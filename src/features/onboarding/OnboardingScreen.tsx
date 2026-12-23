import { useState } from 'react'
import { ArrowRight, CalendarCheck2, Flower2, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useApp } from '@/context/AppContext'
import { cn } from '@/utils/cn'

const SLIDES = [
  {
    title: 'Welcome to Stanley Pond Farm',
    subtitle:
      'Explore 11 Fun Zone attractions, tractor hayrides, Cow Train, and family fun in Astatula, Florida.',
    image: 'https://www.stanleypondfarm.com/assets/hero-tractor-Dv3OJ-BV.jpg',
    badge: 'Family Adventure Farm',
    icon: Sparkles,
  },
  {
    title: 'Private Barn & Birthday Parties',
    subtitle:
      'Choose from 6 party packages, pick your covered or air-conditioned barn, and reserve your date in minutes.',
    image: 'https://www.stanleypondfarm.com/assets/about-jumping-pillow-B7gEIvWc.jpg',
    badge: '6 Party Packages',
    icon: CalendarCheck2,
  },
  {
    title: 'U-Pick Sunflowers & Fishing',
    subtitle:
      'Cut fresh sunflowers and zinnias with a picker’s cup, or bring your own tackle to our two stocked ponds.',
    image: 'https://www.stanleypondfarm.com/assets/boy-sunflower-JYccQOQg.jpg',
    badge: 'Weekend & Weekday Visits',
    icon: Flower2,
  },
] as const

export function OnboardingScreen() {
  const navigate = useNavigate()
  const { completeWelcome } = useApp()
  const [index, setIndex] = useState(0)

  const slide = SLIDES[index]
  const Icon = slide.icon
  const isLast = index === SLIDES.length - 1

  const handleSkip = () => {
    completeWelcome()
    navigate('/auth', { replace: true })
  }

  const handleNext = () => {
    if (isLast) {
      completeWelcome()
      navigate('/auth', { replace: true })
    } else {
      setIndex((i) => i + 1)
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-between bg-[#FAF8F2] px-5 pt-[max(16px,env(safe-area-inset-top,0px))] pb-[max(24px,env(safe-area-inset-bottom,0px))] animate-screen-enter">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img
            src="/favicon.png"
            alt="Stanley Pond Adventure Farm"
            className="h-9 w-auto object-contain"
          />
          <span className="text-[14px] font-bold text-[#172B22]">
            Stanley Pond Farm
          </span>
        </div>
        <button
          type="button"
          onClick={handleSkip}
          className="min-h-[40px] px-2 text-[13px] font-medium text-[#52665C] hover:text-[#172B22] cursor-pointer"
        >
          Skip
        </button>
      </div>

      {/* Slide Content */}
      <div className="my-auto space-y-5 py-4">
        <div className="overflow-hidden rounded-3xl border border-[#E5E0D5] bg-white shadow-xs">
          <img
            src={slide.image}
            alt={slide.title}
            className="h-64 w-full object-cover bg-[#EAF2EE]"
          />
        </div>

        <div className="space-y-2.5 text-center px-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF6DF] border border-[#F3DC96] px-3 py-1 text-[11px] font-semibold text-[#8B5E00]">
            <Icon className="h-3.5 w-3.5" />
            {slide.badge}
          </span>
          <h1 className="text-[22px] font-bold tracking-tight text-[#172B22]">
            {slide.title}
          </h1>
          <p className="text-[14px] leading-relaxed text-[#52665C]">
            {slide.subtitle}
          </p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-4">
        <div className="flex items-center justify-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={cn(
                'h-2 rounded-full transition-all cursor-pointer',
                idx === index ? 'w-6 bg-[#1E4D3B]' : 'w-2 bg-[#D9D2C5]'
              )}
            />
          ))}
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={handleNext}>
          {isLast ? 'Get Started' : 'Next'}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
