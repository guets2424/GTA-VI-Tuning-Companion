import type { GarageState, AppSettings } from '../types';
const record = (v:unknown): v is Record<string,unknown> => typeof v==='object' && v!==null && !Array.isArray(v);
export function isGarageState(v:unknown): v is GarageState {
  // Stage 2 only supports an empty garage; future migrations will validate full build records.
  return record(v) && v.schemaVersion===1 && Array.isArray(v.builds) && v.builds.length===0 &&
    v.activeBuildId===null && record(v.roadmaps) && Object.keys(v.roadmaps).length===0 && typeof v.updatedAt==='string';
}
export function isAppSettings(v:unknown): v is AppSettings {
  return record(v) && (v.language==='fr'||v.language==='en') && (v.theme==='dark'||v.theme==='oled') &&
    typeof v.allowEstimatedData==='boolean' && typeof v.allowDemoData==='boolean';
}
