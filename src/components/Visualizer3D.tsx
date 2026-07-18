'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

interface Visualizer3DProps {
  getBass: () => number
  getTreble: () => number
  getAverage: () => number
  getSliced: (bands: number) => number[]
}

function SphereCore({ getBass, getAverage }: { getBass: () => number; getAverage: () => number }) {
  const meshRef = useRef<THREE.Mesh>(null!)

  useFrame(() => {
    const bass = getBass()
    const avg = getAverage()
    const scale = 1 + bass * 0.8
    meshRef.current.scale.set(scale, scale, scale)
    meshRef.current.rotation.x += 0.003
    meshRef.current.rotation.y += 0.005
    const material = meshRef.current.material as THREE.MeshStandardMaterial
    material.emissiveIntensity = 0.3 + avg * 1.5
    material.color.setHSL(0.75 + bass * 0.15, 0.8, 0.5 + avg * 0.3)
  })

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1, 2]} />
      <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={0.3} metalness={0.5} roughness={0.3} wireframe={false} />
    </mesh>
  )
}

function WireframeSphere({ getBass, getAverage }: { getBass: () => number; getAverage: () => number }) {
  const meshRef = useRef<THREE.Mesh>(null!)

  useFrame(() => {
    const bass = getBass()
    const scale = 1 + bass * 1.2
    meshRef.current.scale.set(scale, scale, scale)
    meshRef.current.rotation.x -= 0.002
    meshRef.current.rotation.y += 0.003
    const material = meshRef.current.material as THREE.MeshBasicMaterial
    material.color.setHSL(0.85 + getAverage() * 0.1, 0.8, 0.4)
  })

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 1]} />
      <meshBasicMaterial color="#a855f7" wireframe transparent opacity={0.3} />
    </mesh>
  )
}

function Particles({ getSliced, getAverage }: { getSliced: (bands: number) => number[]; getAverage: () => number }) {
  const count = 512
  const meshRef = useRef<THREE.Points>(null!)
  const positionsRef = useRef(new Float32Array(count * 3))
  const sizesRef = useRef(new Float32Array(count))

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 2 + Math.random() * 2
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
      sizes[i] = 0.03 + Math.random() * 0.05
    }
    positionsRef.current = pos
    sizesRef.current = sizes

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [count])

  useFrame(() => {
    const bands = getSliced(32)
    const pos = geometry.attributes.position.array as Float32Array
    const avg = getAverage()

    for (let i = 0; i < count; i++) {
      const band = i % bands.length
      const influence = bands[band] || 0
      const theta = (i / count) * Math.PI * 2 + Date.now() * 0.0001
      const phi = Math.acos(2 * ((i / count) * 2 - 1) - 1)
      const r = 2.5 + influence * 3

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    geometry.attributes.position.needsUpdate = true

    const color = new THREE.Color()
    color.setHSL(0.75 + avg * 0.15, 0.8, 0.5)
    const material = meshRef.current.material as THREE.PointsMaterial
    material.color.copy(color)
    material.size = 0.03 + avg * 0.08
  })

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial color="#818cf8" size={0.05} transparent opacity={0.8} sizeAttenuation blending={THREE.AdditiveBlending} />
    </points>
  )
}

function Rings({ getBass }: { getBass: () => number }) {
  const groupRef = useRef<THREE.Group>(null!)

  useFrame(() => {
    const bass = getBass()
    groupRef.current.rotation.y += 0.01
    groupRef.current.rotation.x = Math.sin(Date.now() * 0.0005) * 0.1
    groupRef.current.scale.setScalar(1 + bass * 0.3)
  })

  const ringData = useMemo(() => {
    return Array.from({ length: 6 }).map((_, i) => ({
      radius: 2 + i * 0.5,
      segments: 32,
    }))
  }, [])

  return (
    <group ref={groupRef}>
      {ringData.map((r, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.1, 0, i * 0.3]}>
          <ringGeometry args={[r.radius, r.radius + 0.02, r.segments]} />
          <meshBasicMaterial color={`hsl(${240 + i * 20}, 80%, ${50 + i * 5}%)`} transparent opacity={0.15} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}

export default function Visualizer3D({ getBass, getTreble, getAverage, getSliced }: Visualizer3DProps) {
  return (
    <>
      <color attach="background" args={['#050510']} />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 5, 5]} intensity={1} color="#818cf8" />
      <pointLight position={[-5, 0, 5]} intensity={0.5} color="#a855f7" />
      <pointLight position={[5, -5, 0]} intensity={0.5} color="#6366f1" />

      <Float speed={2} floatIntensity={0.5}>
        <SphereCore getBass={getBass} getAverage={getAverage} />
        <WireframeSphere getBass={getBass} getAverage={getAverage} />
      </Float>

      <Particles getSliced={getSliced} getAverage={getAverage} />
      <Rings getBass={getBass} />

      <Sparkles count={100} scale={10} size={0.05} speed={0.3} color="#818cf8" opacity={0.3} />
    </>
  )
}
