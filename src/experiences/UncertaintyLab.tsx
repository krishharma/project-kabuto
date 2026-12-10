import { Slide } from '../components/Slide'

export function UncertaintyLab() {
  return (
    <Slide
      id="10-uncertainty"
      cardClass="card-limits"
      aside={
        <div className="card card-improve">
          <div className="kicker">
            <span className="kicker-n">09</span>
            <span className="kicker-rule" aria-hidden />
            <span>One improvement</span>
          </div>
          <h2 className="title">What I would do next</h2>
          <ul className="phys-steps">
            <li>
              Add a cushioning layer beneath the metal bowl to increase impact time and stopping distance, potentially reducing the force transmitted.
            </li>
          </ul>
        </div>
      }
    >
      <ul className="phys-steps">
        <li>
          <b>Neck plates untested.</b> I never checked whether the three rear cardboard plates stay rigid, buckle, or peel under shear or a rear hit.
        </li>
        <li>
          <b>Mass and agility.</b> Added mass and a higher center of mass change how the head turns, but I never weighed the build or estimated its moment of inertia.
        </li>
        <li>
          <b>Interfaces.</b> Glue, wrap-to-steel, and print-to-bowl bonds have no shear or peel data, so any of them could fail before the shell does.
        </li>
      </ul>
    </Slide>
  )
}
