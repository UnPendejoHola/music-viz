'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import dynamic from 'next/dynamic'
import { AudioEngine } from '@/lib/audio'

const Visualizer3D = dynamic(() => import('@/components/Visualizer3D'), { ssr: false })

export default function Home() {
  const [playing, setPlaying] = useState(false)
  const [trackName, setTrackName] = useState('')
  const [audio] = useState(() => new AudioEngine())
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const animRef = useRef<number>(0)
  const [, forceRender] = useState(0)

  const getBass = useCallback(() => audio.getBass(), [audio])
  const getTreble = useCallback(() => audio.getTreble(), [audio])
  const getAverage = useCallback(() => audio.getAverage(), [audio])
  const getSliced = useCallback((bands: number) => audio.getSliced(bands), [audio])

  useEffect(() => {
    const tick = () => {
      if (playing) forceRender((n) => n + 1)
      animRef.current = requestAnimationFrame(tick)
    }
    animRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(animRef.current)
  }, [playing])

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setTrackName(file.name)
    if (audioRef.current) {
      audioRef.current.pause()
      audio.stop()
    }
    try {
      audioRef.current = await audio.loadFile(file)
      audioRef.current.play()
      setPlaying(true)
    } catch (err) {
      console.error(err)
    }
  }

  function togglePlay() {
    if (!audioRef.current) return
    if (playing) {
      audioRef.current.pause()
      setPlaying(false)
    } else {
      audioRef.current.play()
      setPlaying(true)
    }
  }

  return (
    <div className="fixed inset-0 bg-[#050510]">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }} gl={{ antialias: true }}>
        <Visualizer3D getBass={getBass} getTreble={getTreble} getAverage={getAverage} getSliced={getSliced} />
      </Canvas>

      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4">
        <label className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900/80 px-5 py-3 text-sm text-zinc-400 backdrop-blur-sm transition-all hover:border-zinc-700 hover:text-zinc-200">
          <input type="file" accept="audio/*" onChange={handleFile} className="hidden" />
          {trackName ? 'Cambiar' : 'Subir cancion'}
        </label>
        {audioRef.current && (
          <button onClick={togglePlay}
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 backdrop-blur-sm transition-all hover:border-zinc-700">
            {playing ? (
              <svg className="h-5 w-5 text-zinc-400" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
            ) : (
              <svg className="h-5 w-5 text-zinc-400" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
            )}
          </button>
        )}
      </div>

      {trackName && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-10">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 px-5 py-2.5 backdrop-blur-sm">
            <p className="text-xs text-zinc-500 truncate max-w-[200px]">{trackName}</p>
          </div>
        </div>
      )}

      {!audioRef.current && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#050510]/80 backdrop-blur-sm">
          <label className="group cursor-pointer text-center">
            <div className="mb-6 inline-flex items-center justify-center">
              <div className="rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 px-8 py-3 backdrop-blur-sm">
                <h1 className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-5xl font-black tracking-tight text-transparent">
                  Music Viz
                </h1>
              </div>
            </div>
            <p className="mb-8 text-zinc-500">Sube una cancion y mira las visuales 3D</p>
            <div className="mx-auto flex w-64 flex-col items-center rounded-2xl border-2 border-dashed border-zinc-800 p-10 transition-all group-hover:border-indigo-500/50">
              <svg className="mb-4 h-10 w-10 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 8.25H7.5a2.25 2.25 0 00-2.25 2.25v9a2.25 2.25 0 002.25 2.25h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25H15m0-3l-3-3m0 0l-3 3m3-3V15" />
              </svg>
              <p className="text-sm font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors">Subir archivo</p>
              <p className="mt-1 text-xs text-zinc-700">MP3, WAV, OGG</p>
            </div>
            <input type="file" accept="audio/*" onChange={handleFile} className="hidden" />
          </label>
        </div>
      )}
    </div>
  )
}
