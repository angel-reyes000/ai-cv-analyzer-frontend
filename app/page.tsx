export default function Home() {
  return (
    <>
      <main className="flex flex-col justify-center items-center h-dvh bg-[url('@/public/fondo_login.png')] bg-cover bg-no-repeat bg-center text-white">
        <form className="flex flex-col border-1 border-gray-600 w-[25%] p-5 gap-5">
          <h1 className="font-bold text-[1.2rem]">Log in</h1>
          <div className="flex flex-col gap-2">
            <label className="flex flex-col">
              <span className="font-semibold text-[0.9rem]">Email:</span>
              <input className="border-2 border-gray-500 p-1"></input>
            </label>
            <label className="flex flex-col">
              <span className="font-semibold text-[0.9rem]">Password:</span>
              <input className="border-2 border-gray-500 p-1"></input>
            </label>
          </div>          
          <button className="p-2 bg-blue-900 cursor-pointer active:scale-98">Log in</button>
        </form>
      </main>
    </>
  );
}
