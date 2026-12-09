'use client'

// Fork copy of the vendored NumberField. Base UI supplies the scrub area, stepping and keyboard
// behaviour; this copy adds the ARIA range properties the audit requires and a real focus ring class.
import { NumberField as BaseNumber } from '@base-ui/react/number-field'

export default function NumberField({ label, unit, step = 1, 'aria-label': ariaLabel, ...props }) {
  const shown = props.value ?? props.defaultValue
  return (
    <BaseNumber.Root className="sc-ui-number" step={step} largeStep={step * 10} {...props}>
      <div className="sc-ui-control sc-ui-number-group">
        <BaseNumber.ScrubArea className="sc-ui-number-scrub" pixelSensitivity={2}>
          <span className="sc-ui-number-label">{label}</span>
          <BaseNumber.ScrubAreaCursor className="sc-ui-number-cursor">↔</BaseNumber.ScrubAreaCursor>
        </BaseNumber.ScrubArea>
        <BaseNumber.Input
          className="sc-ui-number-input"
          aria-label={ariaLabel}
          role="spinbutton"
          aria-valuenow={typeof shown === 'number' ? shown : undefined}
          aria-valuemin={props.min}
          aria-valuemax={props.max}
          aria-valuetext={typeof shown === 'number' ? `${shown}${unit ? ` ${unit}` : ''}` : undefined}
        />
        {unit && <span className="sc-ui-number-unit">{unit}</span>}
      </div>
    </BaseNumber.Root>
  )
}
