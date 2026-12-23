import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useApp } from '@/context/AppContext'
import { useOverlay } from '@/context/OverlayContext'
import { FARM_INFO } from '@/data/farmData'

type AuthMode = 'splash' | 'welcome' | 'login' | 'register' | 'forgot'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  remember: z.boolean().optional(),
})

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

const forgotSchema = z.object({
  email: z.string().email('Enter a valid email address'),
})

export function AuthFlow({
  initialMode = 'welcome',
  returnTo = '/',
}: {
  initialMode?: AuthMode
  returnTo?: string
}) {
  const navigate = useNavigate()
  const { login, register: registerUser, continueAsGuest, completeWelcome } = useApp()
  const { showToast } = useOverlay()
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [resetSent, setResetSent] = useState(false)

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'sarah.jenkins@example.com',
      password: 'password123',
      remember: true,
    },
  })

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
    },
  })

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  })

  const onLoginSubmit = (data: z.infer<typeof loginSchema>) => {
    login(data.email, data.remember ?? true)
    showToast('Welcome back!', 'success', 'Signed in to Stanley Pond Farm.')
    navigate(returnTo, { replace: true })
  }

  const onRegisterSubmit = (data: z.infer<typeof registerSchema>) => {
    registerUser({
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
    })
    showToast('Account created', 'success', `Welcome, ${data.fullName}!`)
    navigate(returnTo, { replace: true })
  }

  const onForgotSubmit = () => {
    setResetSent(true)
    showToast('Reset link sent', 'info', 'Check your inbox for demo reset instructions.')
  }

  const handleGuest = () => {
    continueAsGuest()
    completeWelcome()
    navigate('/', { replace: true })
  }

  if (mode === 'splash') {
    return (
      <div className="flex flex-1 flex-col items-center justify-between bg-[#1E4D3B] px-6 py-12 text-white">
        <div />
        <div className="flex flex-col items-center text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white p-2 shadow-md">
            <img
              src="/favicon.png"
              alt="Stanley Pond Adventure Farm"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="mt-6 text-[24px] font-bold tracking-tight">Stanley Pond Farm</h1>
          <p className="mt-2 max-w-[260px] text-[14px] text-white/80">
            Astatula, Florida • Farm Fun, U-Pick Sunflowers & Private Barn Parties
          </p>
        </div>
        <Button
          variant="sunflower"
          size="lg"
          fullWidth
          onClick={() => setMode('welcome')}
        >
          Get Started
        </Button>
      </div>
    )
  }

  if (mode === 'welcome') {
    return (
      <div className="flex flex-1 flex-col justify-between bg-[#FAF8F2] px-5 py-8 mobile-scroll">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.png"
              alt="Stanley Pond Adventure Farm"
              className="h-11 w-auto object-contain"
            />
            <div>
              <p className="text-[15px] font-bold text-[#172B22]">{FARM_INFO.name}</p>
              <p className="text-[11px] text-[#52665C]">Astatula, FL</p>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-[#E5E0D5] bg-white">
            <img
              src="https://www.stanleypondfarm.com/assets/boy-sunflower-JYccQOQg.jpg"
              alt="Sunflowers at Stanley Pond Farm"
              className="h-44 w-full object-cover"
            />
            <div className="p-4">
              <span className="inline-flex items-center rounded-full bg-[#FEF6DF] px-2.5 py-0.5 text-[11px] font-medium text-[#8B5E00]">
                Family Farm & Events
              </span>
              <h2 className="mt-2 text-[20px] font-bold leading-snug text-[#172B22]">
                Plan your farm visit or book a private barn party
              </h2>
              <p className="mt-1.5 text-[13px] text-[#52665C]">
                Reserve birthday packages, pick your barn, plan U-Pick sunflower visits, and manage bookings in one place.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <Button variant="primary" size="lg" fullWidth onClick={() => setMode('login')}>
            Sign In
          </Button>
          <Button variant="outline" size="lg" fullWidth onClick={() => setMode('register')}>
            Create Account
          </Button>
          <button
            type="button"
            onClick={handleGuest}
            className="w-full min-h-[44px] text-[13px] font-medium text-[#1E4D3B] hover:underline cursor-pointer"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col bg-[#FAF8F2] mobile-scroll">
      <div className="px-4 pt-4">
        <button
          type="button"
          onClick={() => {
            setResetSent(false)
            setMode('welcome')
          }}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-medium text-[#1E4D3B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>

      <div className="px-5 pt-2 pb-8">
        {mode === 'login' && (
          <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
            <div>
              <h1 className="text-[22px] font-bold text-[#172B22]">Welcome back</h1>
              <p className="mt-1 text-[13px] text-[#52665C]">
                Sign in to manage your farm reservations and saved packages.
              </p>
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              error={loginForm.formState.errors.email?.message}
              {...loginForm.register('email')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              error={loginForm.formState.errors.password?.message}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="flex h-9 w-9 items-center justify-center text-[#52665C] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...loginForm.register('password')}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-[13px] text-[#52665C] cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-[#DDD6C8] accent-[#1E4D3B]"
                  {...loginForm.register('remember')}
                />
                Remember login
              </label>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="min-h-[36px] text-[13px] font-medium text-[#1E4D3B] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Sign In
            </Button>

            <p className="text-center text-[13px] text-[#52665C]">
              New to Stanley Pond Farm?{' '}
              <button
                type="button"
                onClick={() => setMode('register')}
                className="font-semibold text-[#1E4D3B] hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
            <div>
              <h1 className="text-[22px] font-bold text-[#172B22]">Create your account</h1>
              <p className="mt-1 text-[13px] text-[#52665C]">
                Required to complete party reservations and manage deposits.
              </p>
            </div>

            <Input
              label="Full Name"
              placeholder="Sarah Jenkins"
              error={registerForm.formState.errors.fullName?.message}
              {...registerForm.register('fullName')}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="sarah@example.com"
              error={registerForm.formState.errors.email?.message}
              {...registerForm.register('email')}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="(352) 555-0148"
              error={registerForm.formState.errors.phone?.message}
              {...registerForm.register('phone')}
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 6 characters"
              error={registerForm.formState.errors.password?.message}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="flex h-9 w-9 items-center justify-center text-[#52665C] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              {...registerForm.register('password')}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Create Account
            </Button>

            <p className="text-center text-[13px] text-[#52665C]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-semibold text-[#1E4D3B] hover:underline cursor-pointer"
              >
                Sign In
              </button>
            </p>
          </form>
        )}

        {mode === 'forgot' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-[22px] font-bold text-[#172B22]">Reset password</h1>
              <p className="mt-1 text-[13px] text-[#52665C]">
                Enter your email to receive a simulated password reset link.
              </p>
            </div>

            {resetSent ? (
              <div className="rounded-2xl border border-[#CBEAD9] bg-[#E7F5EE] p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#1F7A4C] font-semibold text-[14px]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Reset instructions sent</span>
                </div>
                <p className="text-[13px] text-[#172B22]">
                  Demo mode: Use any 6+ character password to sign back in.
                </p>
                <Button variant="primary" size="md" fullWidth onClick={() => setMode('login')}>
                  Return to Sign In
                </Button>
              </div>
            ) : (
              <form onSubmit={forgotForm.handleSubmit(onForgotSubmit)} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  error={forgotForm.formState.errors.email?.message}
                  rightSlot={<Mail className="h-4 w-4 text-[#6E8076] mr-2" />}
                  {...forgotForm.register('email')}
                />
                <Button type="submit" variant="primary" size="lg" fullWidth>
                  Send Reset Link
                </Button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
