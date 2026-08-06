'use client'

import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import { usePrefersReducedMotion } from './hooks'
import { AGENT_LIST } from './tokens'

const UP = new THREE.Vector3(0, 1, 0)

interface RungData {
  a: THREE.Vector3
  b: THREE.Vector3
  mid: THREE.Vector3
  quat: THREE.Quaternion
  len: number
  color: string
}

function buildHelix(rungs: number): RungData[] {
  const data: RungData[] = []
  for (let i = 0; i < rungs; i++) {
    const t = i / (rungs - 1)
    const angle = t * Math.PI * 4
    const y = (t - 0.5) * 7
    const radius = 1.6
    const a = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    const b = new THREE.Vector3(
      Math.cos(angle + Math.PI) * radius,
      y,
      Math.sin(angle + Math.PI) * radius,
    )
    const dir = b.clone().sub(a)
    data.push({
      a,
      b,
      mid: a.clone().add(b).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
      len: dir.length(),
      color: AGENT_LIST[i % AGENT_LIST.length].color,
    })
  }
  return data
}

function Helix({ spin }: { spin: boolean }) {
  const group = useRef<THREE.Group>(null)
  const rungs = useMemo(() => buildHelix(22), [])

  useFrame((state, delta) => {
    if (!group.current) return
    if (spin) {
      group.current.rotation.y += delta * 0.28
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.06
    }
  })

  return (
    <group ref={group} rotation={[0.15, 0, -0.35]}>
      {rungs.map((rung, i) => (
        <group key={i}>
          <mesh position={rung.a}>
            <sphereGeometry args={[0.17, 20, 20]} />
            <meshStandardMaterial
              color="#3B82F6"
              emissive="#3B82F6"
              emissiveIntensity={0.45}
              roughness={0.25}
              metalness={0.3}
            />
          </mesh>
          <mesh position={rung.b}>
            <sphereGeometry args={[0.17, 20, 20]} />
            <meshStandardMaterial
              color="#06B6D4"
              emissive="#06B6D4"
              emissiveIntensity={0.45}
              roughness={0.25}
              metalness={0.3}
            />
          </mesh>
          <mesh position={rung.mid} quaternion={rung.quat}>
            <cylinderGeometry args={[0.045, 0.045, rung.len, 10]} />
            <meshStandardMaterial
              color={rung.color}
              emissive={rung.color}
              emissiveIntensity={0.6}
              roughness={0.35}
              transparent
              opacity={0.9}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* Small drifting "molecule" accents around the helix */
function Molecules({ spin }: { spin: boolean }) {
  const group = useRef<THREE.Group>(null)
  const seeds = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        pos: new THREE.Vector3(
          Math.sin(i * 2.4) * 3.4,
          Math.cos(i * 1.7) * 3.2,
          Math.sin(i * 3.1) * 1.5 - 1,
        ),
        size: 0.05 + (i % 4) * 0.02,
        color: AGENT_LIST[i % AGENT_LIST.length].color,
      })),
    [],
  )

  useFrame((state) => {
    if (group.current && spin) {
      group.current.rotation.y = state.clock.elapsedTime * 0.06
    }
  })

  return (
    <group ref={group}>
      {seeds.map((seed, i) => (
        <mesh key={i} position={seed.pos}>
          <sphereGeometry args={[seed.size, 12, 12]} />
          <meshStandardMaterial
            color={seed.color}
            emissive={seed.color}
            emissiveIntensity={0.8}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}
    </group>
  )
}

export function DnaHelix() {
  const reduced = usePrefersReducedMotion()
  const spin = !reduced

  return (
    <Canvas
      camera={{ position: [0, 0, 8.5], fov: 42 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[6, 6, 6]} intensity={60} color="#8B5CF6" />
      <pointLight position={[-6, -4, 5]} intensity={50} color="#06B6D4" />
      <pointLight position={[0, 5, -4]} intensity={40} color="#3B82F6" />
      <Float
        speed={spin ? 1.4 : 0}
        rotationIntensity={spin ? 0.35 : 0}
        floatIntensity={spin ? 0.9 : 0}
      >
        <Helix spin={spin} />
      </Float>
      <Molecules spin={spin} />
    </Canvas>
  )
}
