'use client'

import { useEffect, useRef } from 'react'

interface Props {
  proctorStatus: 'clean' | 'warned' | 'flagged' | 'terminated'
  warningCount: number
  videoRef: React.RefObject<HTMLVideoElement | null>
}

export function ProctoringOverlay({ proctorStatus, warningCount, videoRef }: Props) {
  const localVideoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    // Pipe the stream from the main videoRef (which is hidden or attached to useProctor)
    // to this visual overlay video element.
    if (localVideoRef.current && videoRef.current && videoRef.current.srcObject) {
      localVideoRef.current.srcObject = videoRef.current.srcObject
    }
  }, [videoRef])

  const getBorderColor = () => {
    switch (proctorStatus) {
      case 'clean': return 'border-green-500'
      case 'warned': return 'border-yellow-500'
      case 'flagged': return 'border-red-500'
      case 'terminated': return 'border-red-900'
      default: return 'border-gray-500'
    }
  }

  const getStatusDot = () => {
    switch (proctorStatus) {
      case 'clean': return 'bg-green-500'
      case 'warned': return 'bg-yellow-500 animate-pulse'
      case 'flagged': return 'bg-red-500 animate-pulse'
      case 'terminated': return 'bg-red-900'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="fixed top-4 right-4 z-40 flex flex-col items-end gap-2 pointer-events-none">
      <div className={`relative w-30 h-22.5 rounded-md overflow-hidden border-4 shadow-lg bg-black ${getBorderColor()}`}>
        <video 
          ref={localVideoRef} 
          autoPlay 
          muted 
          playsInline 
          className="w-full h-full object-cover transform -scale-x-100" // mirror view
        />
        <div className="absolute top-1 left-1 flex items-center gap-1 bg-black/60 px-1.5 py-0.5 rounded text-[10px] text-white">
          <span className={`w-2 h-2 rounded-full ${getStatusDot()}`} />
          <span className="uppercase tracking-wider font-semibold">Proctor</span>
        </div>
      </div>
      
      {warningCount > 0 && (
        <div className="bg-white dark:bg-gray-800 text-xs font-bold px-2 py-1 rounded shadow text-red-600 border border-red-200">
          ⚠️ {warningCount}/5 warnings
        </div>
      )}
    </div>
  )
}
