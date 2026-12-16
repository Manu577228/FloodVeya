import type { Simulation } from './types'

type LegacySimulation = Partial<{
  hydroGrid: Simulation['floodVeya']
  hydroGridDispatches: Simulation['floodVeyaDispatches']
  hydroGrid3: Simulation['floodVeya3']
  hydroGrid3Dispatches: Simulation['floodVeya3Dispatches']
}>

// Read old API responses and saved results while the frontend and backend deploy independently.
export function normalizeSimulation(result: Simulation): Simulation {
  const { hydroGrid, hydroGridDispatches, hydroGrid3, hydroGrid3Dispatches, ...canonical } =
    result as Simulation & LegacySimulation
  return {
    ...canonical,
    floodVeya: canonical.floodVeya ?? hydroGrid!,
    floodVeyaDispatches: canonical.floodVeyaDispatches ?? hydroGridDispatches!,
    floodVeya3: canonical.floodVeya3 ?? hydroGrid3,
    floodVeya3Dispatches: canonical.floodVeya3Dispatches ?? hydroGrid3Dispatches,
  }
}
