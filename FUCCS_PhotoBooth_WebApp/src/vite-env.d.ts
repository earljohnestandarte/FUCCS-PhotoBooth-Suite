/// <reference types="vite/client" />

declare module '*?react' {
  import * as React from 'react'
  const ReactComponent: React.VFC<React.SVGProps<SVGSVGElement>>
  export default ReactComponent
}