import shared from './home.module.css'

/**
 * The room a section stands in (styles in home.module.css › .studio): a soft light from above in
 * the section's own colour, fading into the sections around it.
 */
export function Studio() {
  return (
    <div className={shared.studio} aria-hidden="true">
      <span className={shared.beam} />
    </div>
  )
}
