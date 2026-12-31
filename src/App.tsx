import Experience from './components/Experience.tsx'

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function App() {
  if (!hasWebGL()) {
    return <p className="fallback">The Living Eye needs WebGL, which this browser has disabled or does not support.</p>
  }
  return <Experience />
}
