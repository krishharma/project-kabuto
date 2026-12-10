import { Equation } from '../components/Equation'
import { Slide } from '../components/Slide'

export function EnergyLab() {
  return (
    <Slide id="08-energy" cardClass="card-deck">
      <p className="phys-plain">
        When an object strikes the helmet, it carries kinetic energy. Forces do work over a distance and change that energy.
      </p>

      <Equation tex={'K=\\tfrac12 mv^{2}'} ariaLabel="Kinetic energy equals one half m v squared" />
      <Equation
        tex={'W_{\\mathrm{net}}=\\int\\vec F_{\\mathrm{net}}\\cdot d\\vec r=\\Delta K'}
        ariaLabel="Net work equals the integral of net force dotted with displacement, equal to change in kinetic energy"
      />

      <div className="phys-connect">
        <span className="phys-connect-k">On my helmet</span>
        <p>
          When something hits my helmet, its kinetic energy can be transferred into bending or denting the metal bowl, moving the helmet, and producing sound and heat. If the object stops over a very short distance, the force can be much greater. However, I haven’t tested how my bowl responds to an impact yet, so I can’t say for sure how much energy it absorbs or how well it protects the object underneath.
        </p>
      </div>
    </Slide>
  )
}
