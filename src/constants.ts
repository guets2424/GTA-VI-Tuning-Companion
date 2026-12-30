import type { AppSettings, GarageState, StatKey } from './types';
export const STORAGE_KEYS = { garage: 'gtavi-tuning:garage', settings: 'gtavi-tuning:settings', draft: 'gtavi-tuning:draft', version: 'gtavi-tuning:version' } as const;
export const STAT_KEYS: StatKey[] = ['speed','acceleration','handling','offroad','strength'];
export const DEFAULT_SETTINGS: AppSettings = { language:'fr', theme:'oled', allowEstimatedData:false, allowDemoData:false };
export const EMPTY_GARAGE: GarageState = { schemaVersion:1, builds:[], activeBuildId:null, roadmaps:{}, updatedAt:'2026-12-30' };
