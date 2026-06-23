'use client'

import { useState, useEffect, useRef } from 'react'
import * as faceapi from 'face-api.js'
import { logViolation, ViolationType } from '@/app/actions/proctor'

export interface ProctoringState {
  isReady: boolean
  isCameraOn: boolean
  warningCount: number
  lastViolation: string | null
  proctorStatus: "clean" | "warned" | "flagged" | "terminated"
  videoRef: React.RefObject<HTMLVideoElement | null>
  canvasRef: React.RefObject<HTMLCanvasElement | null>
}

export function useProctor(attemptId: string, onTerminate: () => void): ProctoringState {
  const [isReady, setIsReady] = useState(false)
  const [isCameraOn, setIsCameraOn] = useState(false)
  const [warningCount, setWarningCount] = useState(0)
  const [lastViolation, setLastViolation] = useState<string | null>(null)
  const [proctorStatus, setProctorStatus] = useState<"clean" | "warned" | "flagged" | "terminated">("clean")
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const prevFrameRef = useRef<ImageData | null>(null)
  
  // Anti-spam throttling
  const lastTabSwitchRef = useRef<number>(0)
  
  // Setup Camera and Models
  useEffect(() => {
    let stream: MediaStream | null = null

    const loadModelsAndCamera = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ])

        stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setIsCameraOn(true)
      } catch (err) {
        console.error("Camera access denied or models failed to load", err)
        alert("Camera access is required to take this exam. Accès caméra requis pour passer cet examen.")
      }
    }
    
    loadModelsAndCamera()

    return () => {
      // Cleanup webcam stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  // Mark as ready once video is playing
  useEffect(() => {
    if (!videoRef.current) return
    const onPlay = () => setIsReady(true)
    const videoEl = videoRef.current
    videoEl.addEventListener('play', onPlay)
    return () => videoEl.removeEventListener('play', onPlay)
  }, [isCameraOn])

  // Helper to capture a snapshot
  const captureSnapshot = (): string | undefined => {
    if (!videoRef.current || !canvasRef.current) return undefined
    const video = videoRef.current
    const canvas = canvasRef.current
    
    canvas.width = 320
    canvas.height = 240
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(video, 0, 0, 320, 240)
      return canvas.toDataURL('image/jpeg', 0.5) // 50% quality to keep size small
    }
    return undefined
  }

  // Helper to trigger violation
  const triggerViolation = async (type: ViolationType) => {
    if (proctorStatus === 'terminated') return

    const snapshot = captureSnapshot()
    setLastViolation(type)
    setWarningCount(prev => prev + 1)
    
    try {
      const res = await logViolation(attemptId, {
        type,
        timestamp: new Date().toISOString(),
        snapshotBase64: snapshot
      })
      
      setProctorStatus(res.proctorStatus as "clean" | "warned" | "flagged" | "terminated")
      
      if (res.warningCount >= 5) {
        onTerminate()
      }
    } catch (e) {
      console.error('Failed to log violation', e)
    }
  }

  // Face Detection Loop
  useEffect(() => {
    if (!isReady || proctorStatus === 'terminated') return
    
    const interval = setInterval(async () => {
      if (!videoRef.current) return
      
      const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks()
      
      if (detections.length === 0) {
        triggerViolation('no_face')
      } else if (detections.length > 1) {
        triggerViolation('multiple_faces')
      } else {
        // Check if looking away using face landmarks approximation
        const landmarks = detections[0].landmarks
        const nose = landmarks.getNose()
        const jawOutline = landmarks.getJawOutline()
        
        // Simple heuristic for head pose based on nose position relative to jaw
        const leftJaw = jawOutline[0]
        const rightJaw = jawOutline[16]
        const noseTip = nose[3]
        
        const distLeft = Math.abs(noseTip.x - leftJaw.x)
        const distRight = Math.abs(noseTip.x - rightJaw.x)
        const ratio = distLeft / (distRight + 0.001)
        
        // If ratio is heavily skewed, face is turned
        if (ratio < 0.5 || ratio > 2.0) {
          triggerViolation('looking_away')
        }
      }
    }, 2000)
    
    return () => clearInterval(interval)
  }, [isReady, proctorStatus, attemptId])

  // Motion Detection Loop
  useEffect(() => {
    if (!isReady || proctorStatus === 'terminated') return
    
    const interval = setInterval(() => {
      if (!videoRef.current || !canvasRef.current) return
      
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = 160 // Low res for fast processing
      canvas.height = 120
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      
      if (ctx) {
        ctx.drawImage(video, 0, 0, 160, 120)
        const currentFrame = ctx.getImageData(0, 0, 160, 120)
        
        if (prevFrameRef.current) {
          let diffCount = 0
          const currentData = currentFrame.data
          const prevData = prevFrameRef.current.data
          
          for (let i = 0; i < currentData.length; i += 4) {
            const rDiff = Math.abs(currentData[i] - prevData[i])
            const gDiff = Math.abs(currentData[i+1] - prevData[i+1])
            const bDiff = Math.abs(currentData[i+2] - prevData[i+2])
            if (rDiff + gDiff + bDiff > 100) diffCount++ // Threshold per pixel
          }
          
          if (diffCount > 5000) { // Threshold for total changed pixels
            triggerViolation('motion_blur')
          }
        }
        
        prevFrameRef.current = currentFrame
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isReady, proctorStatus, attemptId])

  // Tab Switch & Fullscreen Handlers
  useEffect(() => {
    if (proctorStatus === 'terminated') return

    const handleVisibilityChange = () => {
      if (document.hidden) {
        const now = Date.now()
        if (now - lastTabSwitchRef.current > 10000) { // 10s debounce
          lastTabSwitchRef.current = now
          triggerViolation('tab_switch')
        }
      }
    }
    
    const handleWindowBlur = () => {
      const now = Date.now()
      if (now - lastTabSwitchRef.current > 10000) {
        lastTabSwitchRef.current = now
        triggerViolation('tab_switch')
      }
    }

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        triggerViolation('fullscreen_exit')
        setTimeout(() => {
          if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {})
          }
        }, 2000)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("blur", handleWindowBlur)
    document.addEventListener("fullscreenchange", handleFullscreenChange)

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("blur", handleWindowBlur)
      document.removeEventListener("fullscreenchange", handleFullscreenChange)
    }
  }, [proctorStatus, attemptId])

  // Copy-Paste Prevention
  useEffect(() => {
    if (proctorStatus === 'terminated') return

    const preventDefault = (e: Event) => e.preventDefault()
    
    const handleKeydown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && ["c","v","x","a","u","s"].includes(e.key.toLowerCase())) ||
        e.key === "F12" ||
        (e.ctrlKey && e.shiftKey && e.key === "I") ||
        (e.ctrlKey && e.shiftKey && e.key === "J") ||
        (e.altKey && e.key === "Tab")
      ) {
        e.preventDefault()
      }
    }

    document.addEventListener("copy", preventDefault)
    document.addEventListener("paste", preventDefault)
    document.addEventListener("cut", preventDefault)
    document.addEventListener("contextmenu", preventDefault)
    document.addEventListener("keydown", handleKeydown)

    return () => {
      document.removeEventListener("copy", preventDefault)
      document.removeEventListener("paste", preventDefault)
      document.removeEventListener("cut", preventDefault)
      document.removeEventListener("contextmenu", preventDefault)
      document.removeEventListener("keydown", handleKeydown)
    }
  }, [proctorStatus])

  return {
    isReady,
    isCameraOn,
    warningCount,
    lastViolation,
    proctorStatus,
    videoRef,
    canvasRef
  }
}
