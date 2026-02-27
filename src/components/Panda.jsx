import React, { useEffect, useRef } from 'react'
import * as THREE from "three"
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, useTexture } from '@react-three/drei'
import gsap from "gsap";
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const Panda = () => {

    gsap.registerPlugin(useGSAP())
    gsap.registerPlugin(ScrollTrigger)

    useThree(({ camera, scene, gl }) => {
        camera.position.z = 0.55
        gl.toneMapping = THREE.ReinhardToneMapping
        gl.outputColorSpace = THREE.SRGBColorSpace
    })

    const [
        mat1, mat2, mat3, mat4, mat5, mat6, mat7, mat8, mat9, mat10,
        mat11, mat12, mat13, mat14, mat15, mat16, mat17, mat18, mat19, mat20
    ] = (useTexture([
        "/matcap/mat-1.png", "/matcap/mat-2.png", "/matcap/mat-3.png", "/matcap/mat-4.png", "/matcap/mat-5.png",
        "/matcap/mat-6.png", "/matcap/mat-7.png", "/matcap/mat-8.png", "/matcap/mat-9.png", "/matcap/mat-10.png",
        "/matcap/mat-11.png", "/matcap/mat-12.png", "/matcap/mat-13.png", "/matcap/mat-14.png", "/matcap/mat-15.png",
        "/matcap/mat-16.png", "/matcap/mat-17.png", "/matcap/mat-18.png", "/matcap/mat-19.png", "/matcap/mat-20.png",
    ])).map(texture => {
        texture.colorSpace = THREE.SRGBColorSpace
        return texture
    })

    const material = useRef({
        uMatcap1: { value: mat19 },
        uMatcap2: { value: mat2 },
        uProgress: { value: 1.0 }
    })

    const pandaMaterial = new THREE.MeshMatcapMaterial({ matcap: mat2 })
    const pandaDarkMaterial = new THREE.MeshMatcapMaterial({ matcap: mat2, color: new THREE.Color(0.2, 0.2, 0.2) })

    function onBeforeCompile(shader) {
        shader.uniforms.uMatcapTexture1 = material.current.uMatcap1
        shader.uniforms.uMatcapTexture2 = material.current.uMatcap2
        shader.uniforms.uProgress = material.current.uProgress

        shader.fragmentShader = shader.fragmentShader.replace(
            "void main() {",
            `
        uniform sampler2D uMatcapTexture1;
        uniform sampler2D uMatcapTexture2;
        uniform float uProgress;
        void main() {
        `
        )

        shader.fragmentShader = shader.fragmentShader.replace(
            "vec4 matcapColor = texture2D( matcap, uv );",
            `
          vec4 matcapColor1 = texture2D( uMatcapTexture1, uv );
          vec4 matcapColor2 = texture2D( uMatcapTexture2, uv );
          float transitionFactor  = 0.2;
          float progress = smoothstep(uProgress - transitionFactor,uProgress, (vViewPosition.x+vViewPosition.y)*0.5 + 0.5);
          vec4 matcapColor = mix(matcapColor2, matcapColor1, progress );
        `
        )
    }

    pandaMaterial.onBeforeCompile = onBeforeCompile
    pandaDarkMaterial.onBeforeCompile = onBeforeCompile

    const pandaModel = useRef()

    useFrame((state) => {
        if (pandaModel.current) {
            pandaModel.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.03 - 0.55;
        }
    })

    useGSAP(() => {
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: "#section-1",
                endTrigger: "#section-3",
                start: "top top",
                end: "bottom bottom",
                markers: true,
                scrub: true
            }
        })

        tl
            .to(pandaModel.current.position, { z: "-=0.75", y: "+=0.1" })
            .to(pandaModel.current.rotation, { x: `+=${Math.PI / 15}` })
            .to(pandaModel.current.rotation, { y: `-=${Math.PI}` }, "third")
            .to(pandaModel.current.position, { x: "-=0.5", z: "+=0.6", y: "-=0.05" }, "third")
    }, [])

    useEffect(() => {
        const setupHover = (selector, mat) => {
            const el = document.querySelector(selector)
            if (el) {
                el.addEventListener("mouseenter", () => {
                    material.current.uMatcap1.value = mat
                    gsap.to(material.current.uProgress, {
                        value: 0.0,
                        duration: 0.3,
                        onComplete: () => {
                            material.current.uMatcap2.value = material.current.uMatcap1.value
                            material.current.uProgress.value = 1.0
                        }
                    })
                })
            }
        }

        setupHover(`.title[img-title="tomorrowland"]`, mat19)
        setupHover(`.title[img-title="navy-pier"]`, mat8)
        setupHover(`.title[img-title="msi-chicago"]`, mat9)
        setupHover(`.title[img-title="phone"]`, mat12)
        setupHover(`.title[img-title="kikk"]`, mat10)
        setupHover(`.title[img-title="kennedy"]`, mat8)
        setupHover(`.title[img-title="opera"]`, mat13)

        const titlesEl = document.querySelector(`.titles`)
        if (titlesEl) {
            titlesEl.addEventListener("mouseleave", () => {
                material.current.uMatcap1.value = mat2
                gsap.to(material.current.uProgress, {
                    value: 0.0,
                    duration: 0.3,
                    onComplete: () => {
                        material.current.uMatcap2.value = material.current.uMatcap1.value
                        material.current.uProgress.value = 1.0
                    }
                })
            })
        }
    }, [])

    return (
        <>
            <group ref={pandaModel} position={[0.25, -0.55, 0]} rotation={[0, Math.PI / 3.9, 0]} scale={[0.8, 0.8, 0.8]}>
                {/* Body */}
                <mesh material={pandaMaterial} position={[0, 0.4, 0]}>
                    <sphereGeometry args={[0.3, 32, 32]} />
                </mesh>
                {/* Head */}
                <mesh material={pandaMaterial} position={[0, 0.82, 0]}>
                    <sphereGeometry args={[0.27, 32, 32]} />
                </mesh>
                {/* Ears */}
                <mesh material={pandaDarkMaterial} position={[-0.18, 1.0, 0]}>
                    <sphereGeometry args={[0.09, 16, 16]} />
                </mesh>
                <mesh material={pandaDarkMaterial} position={[0.18, 1.0, 0]}>
                    <sphereGeometry args={[0.09, 16, 16]} />
                </mesh>
                {/* Eyes patches */}
                <mesh material={pandaDarkMaterial} position={[-0.1, 0.85, 0.22]} rotation={[-0.2, 0.2, 0.4]}>
                    <sphereGeometry args={[0.07, 16, 16]} />
                </mesh>
                <mesh material={pandaDarkMaterial} position={[0.1, 0.85, 0.22]} rotation={[-0.2, -0.2, -0.4]}>
                    <sphereGeometry args={[0.07, 16, 16]} />
                </mesh>
                {/* Eyes whites (pupils) */}
                <mesh position={[-0.09, 0.85, 0.28]}>
                    <sphereGeometry args={[0.02, 16, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[0.09, 0.85, 0.28]}>
                    <sphereGeometry args={[0.02, 16, 16]} />
                    <meshBasicMaterial color="#ffffff" />
                </mesh>
                {/* Nose */}
                <mesh material={pandaDarkMaterial} position={[0, 0.77, 0.26]}>
                    <sphereGeometry args={[0.03, 16, 16]} />
                </mesh>
                {/* Arms */}
                <mesh material={pandaDarkMaterial} position={[-0.3, 0.55, 0.1]} rotation={[0.4, 0, 0.5]}>
                    <capsuleGeometry args={[0.06, 0.15, 16, 16]} />
                </mesh>
                <mesh material={pandaDarkMaterial} position={[0.3, 0.55, 0.1]} rotation={[0.4, 0, -0.5]}>
                    <capsuleGeometry args={[0.06, 0.15, 16, 16]} />
                </mesh>
                {/* Legs */}
                <mesh material={pandaDarkMaterial} position={[-0.18, 0.15, 0.2]} rotation={[Math.PI / 2, 0, 0.2]}>
                    <capsuleGeometry args={[0.08, 0.15, 16, 16]} />
                </mesh>
                <mesh material={pandaDarkMaterial} position={[0.18, 0.15, 0.2]} rotation={[Math.PI / 2, 0, -0.2]}>
                    <capsuleGeometry args={[0.08, 0.15, 16, 16]} />
                </mesh>
            </group>
            <directionalLight position={[0, 5, 5]} color={0xFFFFFF} intensity={10} />
        </>
    )
}

export default Panda
