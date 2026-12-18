"use client"

import { useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { User } from './schemas'; 
import { useRouter } from 'next/navigation';
import { LIMITS, validateEmail, validatePassword } from './validations';

export default function Home() {
  const [dataUser, setDataUser] = useState<User>({
    email: "",
    password: "",
    confirm_password: "",
    new_password: undefined
  });
  const [disabledEmail, setDisabledEmail] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  const router = useRouter();

  async function getUser (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/users/getUser?email=${dataUser.email}`, {
        method: 'GET',
        headers: {
          'content-type': 'application/json'
        }
      })

      const data = await response.json();

      if (response.status != 200) {
        console.log("Error in getUser")
        return
      }

      setDataUser({...dataUser, new_password: data.new_password})
      setDisabledEmail(true)
      console.log("Pass User: ", data)

    } catch (error) {
      console.log("Error in getUser: ", error)
    }
  }

  async function postPassword (e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()

    if (dataUser.password !== dataUser.confirm_password) {
      setMessage("Contraseñas no iguales.")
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

      console.log(data)

    } catch (error) {
      console.log("Error in postPassword: ", error)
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
      console.log("Error in postPassword: ", error)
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

  return (
    <>
      <main className="flex flex-col justify-center items-center h-dvh bg-[url('@/public/fondo_login.png')] bg-cover bg-no-repeat bg-center text-white">
        <form onSubmit={(e) => actionLogIn(e)} className="flex flex-col border-1 border-gray-600 w-[25%] p-5 gap-5">
          <h1 className="font-bold text-[1.2rem]">Log in</h1>
          <div className="flex flex-col gap-2">
            <label className="flex flex-col">
              <span className="font-semibold text-[0.9rem]">Email:</span>
              <input value={dataUser.email} onChange={(e) => setDataUser({...dataUser, email: e.target.value})} type="email" maxLength={LIMITS.users.email} required disabled={disabledEmail} className={"border-2 border-gray-500 p-1" + (disabledEmail ? ' bg-gray-900 ' : '')}></input>
            </label>
            {dataUser.new_password === true ? (
              <>
                <label className="flex flex-col">
                  <span className="font-semibold text-[0.9rem]">New password:</span>
                  <input value={dataUser.password} onChange={(e) => setDataUser({...dataUser, password: e.target.value})} minLength={LIMITS.users.passwordMin} maxLength={LIMITS.users.passwordMax} required className="border-2 border-gray-500 p-1"></input>
                </label>
                <label className="flex flex-col">
                  <span className="font-semibold text-[0.9rem]">Confirm password:</span>
                  <input value={dataUser.confirm_password} onChange={(e) => setDataUser({...dataUser, confirm_password: e.target.value})} minLength={LIMITS.users.passwordMin} maxLength={LIMITS.users.passwordMax} required className="border-2 border-gray-500 p-1"></input>
                </label>
              </>
            ) : null}
            {dataUser.new_password === false ? (
              <>
                <label className="flex flex-col">
                  <span className="font-semibold text-[0.9rem]">Password:</span>
                  <input value={dataUser.password} onChange={(e) => setDataUser({...dataUser, password: e.target.value})} className="border-2 border-gray-500 p-1"></input>
                </label>
              </>
            ) : null}            
          </div> 
          <div className='flex flex-col w-full gap-1'>
            <p className='w-full text-right text-[0.8rem] text-red-400'>{message}</p>         
            <button type="submit" className="p-2 w-full bg-linear-to-r from-[rgb(4,0,130)] to-[rgb(80,56,255)] cursor-pointer font-semibold active:scale-98">{typeof dataUser.new_password === 'boolean' ? 'Log in' : 'Continue'}</button>
          </div>          
        </form>
      </main>
    </>
  );
}
