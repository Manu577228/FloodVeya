/*
 * ╔═════════════════════════════════════════════════════════════════════════════════════╗
 * ║                                                                                     ║
 * ║  █   █  ███  █   █ █   █     ████  █   █  ███  ████   ███  ████  █   █  ███    ███  ║
 * ║  ██ ██ █   █ ██  █ █   █     █   █ █   █ █   █ █   █ █   █ █   █ █   █ █   █     █  ║
 * ║  █ █ █ █████ █ █ █ █   █     ████  █████ █████ ████  █████ █   █ █ █ █ █████     █  ║
 * ║  █   █ █   █ █  ██ █   █     █   █ █   █ █   █ █  █  █   █ █   █ ██ ██ █   █ █   █  ║
 * ║  █   █ █   █ █   █  ███      ████  █   █ █   █ █   █ █   █ ████  █   █ █   █  ███   ║
 * ║                                                                                     ║
 * ║  FLOODVEYA    — Designed & Developed                                                ║
 * ║                                                                                     ║
 * ║  AUTHOR    : Manu Bharadwaj                                                         ║
 * ║  GITHUB    : https://github.com/Manu577228                                          ║
 * ║  YOUTUBE   : https://www.youtube.com/@code-with-Bharadwaj                           ║
 * ║  PORTFOLIO : https://manu-bharadwaj-portfolio.vercel.app/                           ║
 * ║                                                                                     ║
 * ║  © 2026 Manu Bharadwaj. All rights reserved.                                        ║
 * ║                                                                                     ║
 * ╚═════════════════════════════════════════════════════════════════════════════════════╝
 */

import { skipToken, useQuery } from '@tanstack/react-query'
import { client } from './api'
import type { Simulation } from './types'
import { normalizeSimulation } from './simulationWire'
import { readBrandStorage, writeBrandStorage, removeBrandStorage } from './brandStorage'

const queryKey = ['simulation', 'latest']
const storageKey = 'last-benchmark'

function readSavedBenchmark(): Simulation | undefined {
  try {
    const raw = readBrandStorage(localStorage, storageKey)
    if (!raw) return
    const decoded = JSON.parse(raw) as Simulation | null
    if (!decoded) return
    const result = normalizeSimulation(decoded)
    if (!result?.scenario || !result.summary || !result.baseline || !result.floodVeya ||
        !Array.isArray(result.summary.blockedRoadIds) || !Array.isArray(result.summary.activeFloodZoneIds) ||
        !Array.isArray(result.incidents) || !Array.isArray(result.units) ||
        !Array.isArray(result.baselineDispatches) || !Array.isArray(result.floodVeyaDispatches)) return
    return result
  } catch {
    return undefined
  }
}

export function useLatestSimulation() {
  return useQuery({ queryKey, queryFn: skipToken, initialData: readSavedBenchmark, gcTime: Infinity }).data
}

export function saveLatestSimulation(result: Simulation) {
  client.setQueryData(queryKey, result)
  try {
    const serialized = JSON.stringify(result)
    if (serialized.length < 1_000_000) writeBrandStorage(localStorage, storageKey, serialized)
    else removeBrandStorage(localStorage, storageKey)
  } catch {
    // The result remains available for this tab and can still be exported.
  }
}
