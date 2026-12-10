import { Equation } from '../components/Equation'
import { Slide } from '../components/Slide'

export function ImpulseLab() {
  return (
    <Slide id="07-impulse" cardClass="card-deck">
      <p className="phys-plain">
        How does the duration of an impact change the average force on the helmet and whatever sits under it?
      </p>

      <Equation
        tex={'J=\\int_{t_i}^{t_f}F(t)\\,dt=\\Delta p'}
        ariaLabel="Impulse equals the integral of force over time, equal to change in momentum"
      />
      <Equation
        tex={'F_{\\mathrm{avg}}=\\dfrac{\\Delta p}{\\Delta t}'}
        ariaLabel="Average force equals change in momentum divided by contact time"
      />

      <ul className="phys-steps">
        <li>Impulse is the area under a force-time graph. It equals the change in momentum.</li>
        <li>Same impulse, longer contact time → lower average force.</li>
        <li>Same impulse, shorter contact time → higher average force.</li>
        <li>
          Average force is not peak force. Two hits can share the same impulse and still have very different maxima.
        </li>
      </ul>

      <div className="phys-connect">
        <span className="phys-connect-k">On my helmet</span>
        <p>
          The metal bowl acts as the main shell. During an impact, its deformation and motion may change the duration and distribution of the applied force. According to the impulse-momentum theorem, increasing collision duration reduces average force for the same change in momentum. However, this does not automatically mean less force reaches the object underneath. That also depends on factors like the shell’s deformation, support conditions, and energy transfer.
        </p>
      </div>
    </Slide>
  )
}
