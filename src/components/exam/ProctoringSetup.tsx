'use client'

import { useState, useEffect, useRef } from 'react'
import * as faceapi from 'face-api.js'
import { Button } from '@/components/ui/button'

export function ProctoringSetup({ onComplete }: { onComplete: () => void }) {
  const [cameraGranted, setCameraGranted] = useState(false)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [faceDetected, setFaceDetected] = useState(false)
  const [goodLighting, setGoodLighting] = useState(false)
  const [singlePerson, setSinglePerson] = useState(false)
  const [loadingMsg, setLoadingMsg] = useState('Initializing...')
  
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    let stream: MediaStream | null = null
    const init = async () => {
      try {
        setLoadingMsg('Loading models / Chargement des modèles...')
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
          faceapi.nets.faceExpressionNet.loadFromUri('/models')
        ])
        setModelsLoaded(true)

        setLoadingMsg('Requesting camera / Demande de caméra...')
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setCameraGranted(true)
        }
      } catch (err) {
        console.error(err)
        setLoadingMsg('Failed to initialize. Please grant camera permissions. / Échec de l\'initialisation. Veuillez accorder les permissions de la caméra.')
      }
    }
    init()

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop())
    }
  }, [])

  useEffect(() => {
    if (!cameraGranted || !modelsLoaded) return

    const checkFace = async () => {
      if (!videoRef.current) return
      
      const detections = await faceapi.detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks()
      
      if (detections.length === 0) {
        setFaceDetected(false)
        setSinglePerson(false)
        setGoodLighting(false)
      } else if (detections.length === 1) {
        setFaceDetected(true)
        setSinglePerson(true)
        // Proxy for lighting: if detector has high confidence
        setGoodLighting(detections[0].detection.score > 0.6)
      } else {
        setFaceDetected(true)
        setSinglePerson(false)
      }
    }

    const interval = setInterval(checkFace, 1000)
    return () => clearInterval(interval)
  }, [cameraGranted, modelsLoaded])

  const allPassed = cameraGranted && modelsLoaded && faceDetected && goodLighting && singlePerson

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-card text-card-foreground rounded-lg shadow-lg border">
      <h2 className="text-2xl font-bold mb-4">Proctoring Setup / Configuration</h2>
      
      <div className="flex gap-4 mb-6">
        <div className="w-1/2 rounded bg-black overflow-hidden relative aspect-video">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          {!cameraGranted && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-sm text-center p-4">
              {loadingMsg}
            </div>
          )}
        </div>
        <div className="w-1/2 flex flex-col justify-center space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <span>{cameraGranted ? '✅' : '❌'}</span>
            <span>Camera access granted</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{modelsLoaded ? '✅' : '❌'}</span>
            <span>Models loaded</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{faceDetected ? '✅' : '❌'}</span>
            <span>Face detected in frame</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{goodLighting ? '✅' : '❌'}</span>
            <span>Good lighting detected</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{singlePerson ? '✅' : '❌'}</span>
            <span>Single person in frame</span>
          </div>
        </div>
      </div>

      {!allPassed && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400 rounded text-sm mb-4">
          <p className="font-semibold mb-1">Please fix the following / Veuillez corriger :</p>
          <ul className="list-disc pl-5">
            {!cameraGranted && <li>Grant camera permissions. / Accordez l'accès à la caméra.</li>}
            {cameraGranted && !faceDetected && <li>Position your face in the center of the camera. / Positionnez votre visage au centre de la caméra.</li>}
            {cameraGranted && faceDetected && !goodLighting && <li>Ensure good lighting. / Assurez un bon éclairage.</li>}
            {cameraGranted && !singlePerson && <li>You must be alone in the room. / Vous devez être seul dans la pièce.</li>}
          </ul>
        </div>
      )}

      <Button 
        onClick={onComplete} 
        disabled={!allPassed} 
        className="w-full font-bold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
      >
        {allPassed ? "Begin Exam / Commencer l'examen" : "Waiting for setup to complete..."}
      </Button>
    </div>
  )
}
