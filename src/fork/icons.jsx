'use client'

import { useId } from 'react'

// Icons used by fork features only. They stay out of src/system/icons.tsx because that file is copied in
// from the design system on every release. Same grid and stroke as the vendored icons: 24px grid, a
// 1.25px line at 16px.
const Icon = ({ size = 16, children, ...rest }) => {
  const px = typeof size === 'number' ? size : 16
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={(1.25 * 24) / px}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={rest['aria-label'] ? undefined : true}
      {...rest}
    >
      {children}
    </svg>
  )
}

// The bar's Layers button: three stacked planes
export const LayersIcon = (props) => (
  <Icon {...props}>
    <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </Icon>
)

// A layer that holds other layers
export const FrameIcon = (props) => (
  <Icon {...props}>
    <line x1="22" x2="2" y1="6" y2="6" />
    <line x1="22" x2="2" y1="18" y2="18" />
    <line x1="6" x2="6" y1="2" y2="22" />
    <line x1="18" x2="18" y1="2" y2="22" />
  </Icon>
)

// An image, video or embedded frame
export const ImageIcon = (props) => (
  <Icon {...props}>
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </Icon>
)

// An SVG or other drawing
export const VectorIcon = (props) => (
  <Icon {...props}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <circle cx="12" cy="12" r="1" />
  </Icon>
)

// A value that a type style owns: seen, not editable
export const LockIcon = (props) => (
  <Icon {...props}>
    <rect width="14" height="10" x="5" y="11" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
)

// A value that could not be read as a number or a CSS size
export const WarningIcon = (props) => (
  <Icon {...props}>
    <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Icon>
)


// The token picker: hollow with a dot at rest; when the value uses a token, the square is
// filled and the dot becomes a hole, the inverse of the same shape.
export const TokenDot = ({ size = 10, ...props }) => {
  const maskId = `sc-token-pick-${useId().replace(/:/g, '')}`
  return (
    <Icon {...props} size={size}>
      <g className="sc-token-pick-hollow">
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <circle cx="12" cy="12" r="1" />
      </g>
      <g className="sc-token-pick-used">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="white" />
            <circle cx="12" cy="12" r="2.5" fill="black" />
          </mask>
        </defs>
        <rect width="18" height="18" x="3" y="3" rx="2" fill="currentColor" stroke="none" mask={`url(#${maskId})`} />
      </g>
    </Icon>
  )
}
