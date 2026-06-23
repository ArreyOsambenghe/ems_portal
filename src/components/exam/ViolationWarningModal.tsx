'use client'

import { useEffect, useState } from 'react'

interface Props {
  violationType: string | null
  warningCount: number
}

export function ViolationWarningModal({ violationType, warningCount }: Props) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (violationType) {
      setShow(true)
      const timer = setTimeout(() => setShow(false), 4000)
      return () => clearTimeout(timer)
    }
  }, [violationType, warningCount]) // Trigger when count changes too

  if (!show || !violationType) return null

  const getMessage = () => {
    switch (violationType) {
      case 'no_face': 
        return { en: 'Face not detected. Please stay in frame.', fr: 'Visage non détecté. Restez dans le champ.' }
      case 'multiple_faces': 
        return { en: 'Multiple faces detected. You must be alone.', fr: 'Plusieurs visages détectés. Vous devez être seul.' }
      case 'looking_away': 
        return { en: 'Please look at your screen.', fr: 'Regardez votre écran.' }
      case 'tab_switch': 
        return { en: 'Do not leave this tab. This has been recorded.', fr: 'Ne quittez pas cet onglet. Ceci a été enregistré.' }
      case 'fullscreen_exit': 
        return { en: 'Please stay in fullscreen mode.', fr: 'Restez en mode plein écran.' }
      case 'motion_blur': 
        return { en: 'Excessive movement detected.', fr: 'Mouvement excessif détecté.' }
      default: 
        return { en: 'Proctoring violation detected.', fr: 'Violation détectée.' }
    }
  }

  const msg = getMessage()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="bg-red-600 text-white p-6 rounded-lg shadow-2xl max-w-md w-full text-center animate-in zoom-in duration-300">
        <div className="text-4xl mb-3">⚠️</div>
        <p className="font-bold text-lg mb-1">{msg.en}</p>
        <p className="font-medium text-sm mb-4 opacity-90">{msg.fr}</p>
        
        <div className="bg-red-800/50 rounded py-2 px-4 inline-block text-sm font-semibold">
          Warning {warningCount} of 5. Exam will auto-submit at 5.
        </div>
      </div>
    </div>
  )
}
