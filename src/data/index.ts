import vehicles from './vehicles.json';
import shops from './mod_shops.json';
import parts from './parts.json';
import presets from './build_presets.json';
import offers from './offers.json';
import effects from './performance_effects.json';
import market from './market_references.json';
import technical from './technical_parts.json';
import menu from './menu_references.json';
import aliases from './identity_aliases.json';
import racing from './racing_measurements.json';
import study from './racing_study.json';
import type { Dataset, Vehicle, ModShop, Part, BuildPreset, ShopOffer, PerformanceEffect, TechnicalPart, MarketReference, MenuReference, IdentityAlias, RacingMeasurement, RacingAttribution, RacingStudy } from '../types';
// JSON literals use inferred string types; runtime validation is covered by dataset integrity tests.
export const datasets = {
 vehicles: vehicles as Vehicle[],
 shops: shops as Dataset<ModShop>,
 parts: parts as Dataset<Part>,
 presets: presets as Dataset<BuildPreset>,
 offers: offers as Dataset<ShopOffer>,
 effects: effects as Dataset<PerformanceEffect>,
 market: market as Dataset<MarketReference>,
 technical: technical as Dataset<TechnicalPart>,
 menu: menu as {schemaVersion:number;dataVersion:string;source:string;rights:string;items:MenuReference[]},
 aliases: aliases as IdentityAlias[],
 racing: racing as RacingAttribution & {items:RacingMeasurement[]},
 study: study as RacingStudy,
};
