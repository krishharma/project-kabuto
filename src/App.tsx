import { useRef } from 'react'
import { Footer, Header, HelpModal, Lightbox, MenuModal, PresenterPanel } from './components/Chrome'
import { Stage3D } from './components/Stage3D'
import { Anatomy } from './experiences/Anatomy'
import { Conclusion } from './experiences/Conclusion'
import { EnergyLab } from './experiences/EnergyLab'
import { BuildProcess } from './experiences/BuildProcess'
import { Evidence } from './experiences/Evidence'
import { Heritage } from './experiences/Heritage'
import { ImpulseLab } from './experiences/ImpulseLab'
import { Introduction } from './experiences/Introduction'
import { LoadPath } from './experiences/LoadPath'
import { UncertaintyLab } from './experiences/UncertaintyLab'
import { useReducedMotionPref } from './hooks/useReducedMotion'
import { useKeyboardNavigation, useBuildStepWheel, useScrollProgress } from './hooks/useSceneNavigation'
import { usePresentationStore } from './store/presentationStore'
import { pinLayer } from './three/Overlays'

export default function App() {
  const scroller = useRef<HTMLElement>(null)
  useScrollProgress(scroller)
  useBuildStepWheel(scroller)
  useKeyboardNavigation()
  useReducedMotionPref()
  const sceneId = usePresentationStore((s) => s.sceneId)
  const reduced = usePresentationStore((s) => s.reducedMotion)

  return (
    <div className={`app mode-guided scene-${sceneId} ${reduced ? 'reduced' : ''}`}>
      <div className="backdrop" aria-hidden />
      <Stage3D />
      <div className="pin-layer" ref={(el) => { pinLayer.current = el }} />
      <main ref={scroller} className="scroller" tabIndex={-1}>
        <Introduction />
        <Heritage />
        <Anatomy />
        <BuildProcess />
        <Evidence />
        <ImpulseLab />
        <EnergyLab />
        <LoadPath />
        <UncertaintyLab />
        <Conclusion />
      </main>
      <div className="vignette" aria-hidden />
      <Header />
      <Footer />
      <PresenterPanel />
      <MenuModal />
      <HelpModal />
      <Lightbox />
    </div>
  )
}
