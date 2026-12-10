import { Slide } from '../components/Slide'
import { BUILD_STEPS as STEPS, LAST_BUILD_STEP } from '../config/buildSteps'
import { usePresentationStore } from '../store/presentationStore'

export function BuildProcess() {
  const step = usePresentationStore((s) => s.buildStep)
  const setStep = usePresentationStore((s) => s.setBuildStep)
  const go = (n: number) => setStep(Math.max(0, Math.min(LAST_BUILD_STEP, n)))

  return (
    <Slide id="04b-build">
      <ol className="build-steps">
        {STEPS.map((s, i) => (
          <li key={s.t} className={i === step ? 'on' : i < step ? 'done' : ''}>
            <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
              <span className="build-n">{i + 1}</span>
              <span className="build-t">{s.t}</span>
            </button>
            {i === step && (
              <div className="build-d">
                <span>{s.d}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <div className="build-controls">
        <button type="button" className="tb" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
          ←
        </button>
        <span className="build-count">
          {step + 1} / {STEPS.length}
        </span>
        <button type="button" className="tb" onClick={() => go(step + 1)} disabled={step === LAST_BUILD_STEP} aria-label="Next step">
          →
        </button>
        <span className="build-progress" aria-hidden>
          <i style={{ width: `${(step / LAST_BUILD_STEP) * 100}%` }} />
        </span>
      </div>
    </Slide>
  )
}
