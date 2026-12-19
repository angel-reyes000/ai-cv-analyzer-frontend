"use client"

import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import Image from 'next/image';
import logo from '@/public/logo_cvision.png';
import LoginBackground from './components/login_background';
import { User } from './schemas';
import { useRouter } from 'next/navigation';
import { LIMITS, apiErrorMessage, validateConfirmPassword, validateEmail, validatePassword } from './validations';
import { LuArrowRight, LuBookmarkCheck, LuCircleAlert, LuEye, LuEyeOff, LuFileSearch, LuSparkles } from 'react-icons/lu';

const inputClass = 'h-12 w-full rounded-xl border border-border bg-white px-3.5 text-base text-foreground shadow-xs transition-[border-color,box-shadow] placeholder:text-slate-400 focus:border-secondary focus:outline-none focus:ring-4 focus:ring-blue-500/15 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground'

const features = [
  { icon: LuSparkles, text: 'Match score of every CV against your job vacancy.' },
  { icon: LuFileSearch, text: 'Structured profile: skills, experience, education and languages.' },
  { icon: LuBookmarkCheck, text: 'Save contacts and follow them with status and notes.' },
]

export default function Home() {
  const [dataUser, setDataUser] = useState<User>({
    email: "",
    password: "",
    confirm_password: "",
    new_password: undefined
  });
  const [disabledEmail, setDisabledEmail] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const router = useRouter();

  async function getUser (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/users/getUser?email=${encodeURIComponent(dataUser.email)}`, {
        method: 'GET',
        headers: {
          'content-type': 'application/json'
        }
      })

      const data = await response.json();

      if (response.status != 200) {
        //console.log("Error in getUser")
        setMessage(apiErrorMessage(data, "Error to check the email."))
        return
      }

      // The backend answers 200 with null when the email is not registered.
      if (!data) {
        setMessage("This email is not registered.")
        return
      }

      setDataUser({...dataUser, new_password: data.new_password})
      setDisabledEmail(true)
      //console.log("Pass User: ", data)

    } catch (error) {
      //console.log("Error in getUser: ", error)
      setMessage("Could not connect to the server.")
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  }

  async function postPassword (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    const confirmError = validateConfirmPassword(dataUser.password, dataUser.confirm_password)
    if (confirmError) {
      setMessage(confirmError)
      setTimeout(() => setMessage(""), 3000);
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/auth/postPassword`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          email: dataUser.email,
          password: dataUser.password,
        })
      })

      const data = await response.json()

      window.location.reload();

      if (response.status != 200) {
        setMessage(apiErrorMessage(data, "Error to create the password."))
        return
      }

      router.push("/analyzer")

    } catch (error) {
      //console.log("Error in postPassword: ", error)
      setMessage("Could not connect to the server.")
    } finally {
      setTimeout(() => setMessage(""), 5000);
    }
  }

  async function login (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/auth/login`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          email: dataUser.email,
          password: dataUser.password,
        })
      })

      const data = await response.json()
      //console.log(data)

      if (response.status != 200) {
        setMessage("Invalid password.")
        return
      }

      localStorage.setItem("token", data);  
      router.push("/analyzer")

    } catch (error) {
      //console.log("Error in postPassword: ", error)
      setMessage("Could not connect to the server.")
    } finally {
      setTimeout(() => setMessage(""), 3000);
    }
  }

  function actionLogIn (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    // Validations based on the users table (email VARCHAR(50)) and password rules.
    const validationError = validateEmail(dataUser.email) ?? (typeof dataUser.new_password === 'boolean' ? validatePassword(dataUser.password) : undefined)
    if (validationError) {
      setMessage(validationError)
      setTimeout(() => setMessage(""), 3000);
      return
    }
    if (typeof dataUser.new_password === 'undefined') {
      getUser(e)
    } else if (dataUser.new_password === false) {
      login(e)
    } else if (dataUser.new_password === true) {
      postPassword(e)
    }
  }

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      aria-pressed={showPassword}
      className="absolute inset-y-0 right-1 my-auto grid size-10 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
      {showPassword ? <LuEyeOff aria-hidden size={18} /> : <LuEye aria-hidden size={18} />}
    </button>
  )

  return (
    <>
      <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
        <LoginBackground />
        <div className="relative grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <section className="hidden text-white lg:block motion-safe:animate-fade-up">
            <div className="flex items-center gap-3">
              <Image src={logo} width={56} height={56} alt="" loading="eager" className="rounded-2xl shadow-lg shadow-black/20" />
              <p className="font-heading text-xl font-semibold tracking-tight">CVision</p>
            </div>
            <p className="mt-10 max-w-md font-heading text-4xl font-semibold leading-tight text-balance">Find the right candidate for every job vacancy.</p>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">Upload CVs, compare them against your job vacancies with AI and keep track of the people you want to contact.</p>
            <ul className="mt-10 flex max-w-md flex-col gap-4">
              {features.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-white/90">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm"><Icon aria-hidden size={20} /></span>
                  {text}
                </li>
              ))}
            </ul>
          </section>

          <form onSubmit={(e) => actionLogIn(e)} className="flex w-full max-w-md flex-col gap-6 justify-self-center rounded-3xl bg-white/95 p-6 text-foreground shadow-2xl shadow-black/30 ring-1 ring-white/40 backdrop-blur-xl sm:p-8 motion-safe:animate-fade-up">
            <div className="flex flex-col gap-4">
              <Image src={logo} width={48} height={48} alt="" loading="eager" className="lg:hidden" />
              <div>
                <h1 className="font-heading text-2xl font-semibold tracking-tight">Log in</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  {dataUser.new_password === true ? 'Create a password to activate your account.' : dataUser.new_password === false ? 'Welcome back. Enter your password.' : 'Enter your email to continue.'}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold">Email</span>
                <input value={dataUser.email} onChange={(e) => setDataUser({...dataUser, email: e.target.value})} type="email" autoComplete="email" placeholder="you@company.com" maxLength={LIMITS.users.email} required disabled={disabledEmail} className={inputClass}></input>
              </label>
              {dataUser.new_password === true ? (
                <>
                  <label className="flex flex-col gap-1.5 motion-safe:animate-fade-up">
                    <span className="text-sm font-semibold">New password</span>
                    <span className="relative">
                      <input value={dataUser.password} onChange={(e) => setDataUser({...dataUser, password: e.target.value})} type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={LIMITS.users.passwordMin} maxLength={LIMITS.users.passwordMax} required className={inputClass + ' pr-12'}></input>
                      {passwordToggle}
                    </span>
                    <span className="text-xs text-muted-foreground">At least {LIMITS.users.passwordMin} characters.</span>
                  </label>
                  <label className="flex flex-col gap-1.5 motion-safe:animate-fade-up">
                    <span className="text-sm font-semibold">Confirm password</span>
                    <input value={dataUser.confirm_password} onChange={(e) => setDataUser({...dataUser, confirm_password: e.target.value})} type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={LIMITS.users.passwordMin} maxLength={LIMITS.users.passwordMax} required className={inputClass}></input>
                  </label>
                </>
              ) : null}
              {dataUser.new_password === false ? (
                <>
                  <label className="flex flex-col gap-1.5 motion-safe:animate-fade-up">
                    <span className="text-sm font-semibold">Password</span>
                    <span className="relative">
                      <input value={dataUser.password} onChange={(e) => setDataUser({...dataUser, password: e.target.value})} type={showPassword ? 'text' : 'password'} autoComplete="current-password" className={inputClass + ' pr-12'}></input>
                      {passwordToggle}
                    </span>
                  </label>
                </>
              ) : null}
            </div>
            <div className="flex w-full flex-col gap-3">
              <p role="alert" className="flex min-h-5 items-center gap-1.5 text-sm font-medium text-destructive">
                {message ? <><LuCircleAlert aria-hidden size={16} className="shrink-0" />{message}</> : null}
              </p>
              <button type="submit" className="group inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-white shadow-lg shadow-primary/25 transition-[background-color,transform] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]">
                {typeof dataUser.new_password === 'boolean' ? 'Log in' : 'Continue'}
                <LuArrowRight aria-hidden size={18} className="transition-transform motion-safe:group-hover:translate-x-0.5" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
