'use client'

import { useEffect, useState } from 'react'

interface Props {
  onAutoSubmit: () => void
}

export function TerminationScreen({ onAutoSubmit }: Props) {
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          onAutoSubmit()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [onAutoSubmit])

  return (
    <div className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-red-950 text-red-50 p-6 text-center">
      <div className="max-w-xl">
        <div className="text-7xl mb-6">🛑</div>
        <h1 className="text-3xl md:text-4xl font-extrabold mb-4">
          Your exam has been terminated.
          <br/>
          <span className="text-2xl md:text-3xl text-red-300 opacity-90 block mt-2">Votre examen a été clôturé.</span>
        </h1>
        <p className="text-lg md:text-xl text-red-200 mb-8 max-w-md mx-auto">
          Due to repeated violations of academic integrity policies (5 warnings reached).
        </p>
        
        <div className="bg-red-900/50 p-4 rounded-lg inline-block border border-red-500/30">
          <p className="font-bold text-lg">Auto-submitting your attempt in {countdown}...</p>
          <p className="text-sm opacity-80 mt-1">Please wait / Veuillez patienter</p>
        </div>
      </div>
    </div>
  )
}
