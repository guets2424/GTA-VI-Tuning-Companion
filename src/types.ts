export type ID = string;
export type StatKey = 'speed' | 'acceleration' | 'handling' | 'offroad' | 'strength';
export type VehicleStats = Record<StatKey, number>;
export type StatModifiers = Partial<VehicleStats>;
export type VehicleClass = 'super' | 'sports' | 'sports_classic' | 'muscle' | 'coupe' | 'sedan' | 'compact' | 'suv' | 'offroad' | 'motorcycle' | 'van' | 'utility' | 'commercial' | 'industrial' | 'emergency' | 'special';
export type Drivetrain = 'FWD' | 'RWD' | 'AWD' | '4WD' | 'OTHER';
export type ShopSpecialty = string;
export type PartCategory = 'kit' | 'boost' | 'intake' | 'engine' | 'turbo' | 'transmission' | 'brakes' | 'suspension' | 'tires' | 'differential' | 'armor' | 'weight_reduction' | 'aerodynamics' | 'exhaust' | 'cosmetic';
export type BuildObjective = 'race' | 'drift' | 'offroad' | 'drag' | 'armored';
export type BuildMode = 'free' | 'guided';
export type DataStatus = 'verified' | 'estimated' | 'unverified' | 'demo';
export interface DataSource { name: string; url?: string; checkedAt?: string; note?: string }
export interface DataProvenance { status: DataStatus; gameVersion: string | null; sources: DataSource[] }
export interface Dataset<T> { schemaVersion: number; dataVersion: string; updatedAt: string; items: T[] }
export interface Vehicle {
  id: string;
  base_model_id: string | null;
  is_standout: boolean;
  name: string;
  brand: string | null;
  class: string | null;
  register_price: number | null;
  sell_value: number | null;
  specialist_shop_id: string | null;
  base_stats: Record<StatKey, number | null>;
  image_url: string | null;
  sources: string[];
  confidence: 'verified' | 'partial' | 'community';
  needs_review: boolean;
}
export interface MapPosition { x: number; y: number; z?: number }
export interface ModShop { id: ID; name: string; region: string; district?: string | null; county?: string | null; native_position?: MapPosition | null; edition?: string | null; specialties: ShopSpecialty[]; supportedCategories: PartCategory[]; position: MapPosition | null; image?: string; unlockCondition?: string; provenance: DataProvenance }
export interface PartCompatibility { allowedVehicleIds?: ID[]; excludedVehicleIds?: ID[]; allowedClasses?: VehicleClass[]; allowedDrivetrains?: Drivetrain[]; requiredVehicleTags?: string[]; excludedVehicleTags?: string[]; requiredPartIds?: ID[]; incompatiblePartIds?: ID[] }
export interface PartAvailability { shopIds: ID[]; specialties: ShopSpecialty[] }
export interface Part { id: ID; name: string; description: string; category: PartCategory; level: number; price: number | null; statModifiers: StatModifiers | null; objectiveBonuses?: Partial<Record<BuildObjective, number>>; availability: PartAvailability; compatibility: PartCompatibility; unlockCondition?: string; image?: string; provenance: DataProvenance }
export interface BuildPreset { id: ID; name: string; description: string; objective: BuildObjective; icon: string; statWeights: VehicleStats; objectiveBonusWeight: number; preferredCategories: PartCategory[]; requiredCategories: PartCategory[]; excludedCategories: PartCategory[]; minimumStats?: StatModifiers }
export type PartSelection = Partial<Record<PartCategory, ID>>;
export interface OptimizationOptions { budget: number | null; includePurchasePrice: boolean; availableShopIds?: ID[]; unlockedPartIds?: ID[]; allowEstimatedData: boolean; allowDemoData: boolean }
export interface Build { id: ID; name: string; vehicleId: ID; mode: BuildMode; objective: BuildObjective | null; selectedParts: PartSelection; alreadyOwned: boolean; createdAt: string; updatedAt: string; dataVersion: string }
export interface StatsComparison { base: VehicleStats; modified: VehicleStats; delta: VehicleStats }
export interface BuildCost { purchase: number | null; preparation: number | null; total: number | null; remaining: number | null }
export interface OptimizationResult { selectedParts: PartSelection; stats: StatsComparison; cost: BuildCost; score: number; optimality: 'exact' | 'approximate'; warnings: string[] }
export interface RoadmapStep { id: ID; order: number; shopId: ID; partIds: ID[]; subtotal: number | null }
export interface Roadmap { buildId: ID; steps: RoadmapStep[]; completedPartIds: ID[]; totalVisits: number; unassignedPartIds: ID[] }
export interface GarageState { schemaVersion: number; builds: Build[]; activeBuildId: ID | null; roadmaps: Record<ID, Roadmap>; updatedAt: string }
export interface AppSettings { language: 'fr' | 'en'; theme: 'dark' | 'oled'; allowEstimatedData: boolean; allowDemoData: boolean }
export type AppTab = 'vehicles' | 'configurator' | 'shops' | 'garage';

export interface TechnicalPart { id: string; internal_name: string; label: string | null; vehicle_model: string | null; price: null; shop_id: null; availability: null; effects: null; confidence: 'partial' | 'community'; needs_review: true; sources: string[] }
export interface ShopOffer { id: ID; part_id: ID; shop_id: ID; vehicle_id: ID; base_price: number | null; observed_price: number | null; discount_percent: number | null; currency: 'GTA$'; game_version: string | null; date_observed: string | null; unlock_condition: string | null; exclusive: boolean | null; sources: string[]; confidence: 'verified' | 'partial' | 'community'; needs_review: boolean }
export interface PerformanceEffect { id: ID; part_id: ID; vehicle_id: ID; installed_part_ids: ID[] | null; deltas: Record<StatKey, number | null>; game_version: string | null; date_observed: string | null; sources: string[]; confidence: 'verified' | 'partial' | 'community'; needs_review: boolean }

// An observation records an exact vehicle, part, shop and prior configuration.
// Local records are never promoted to the shared verified catalogue.
export interface TuningObservation {
 id: ID; partId: ID; vehicleId: ID; shopId: ID; name: string; category: PartCategory;
 price: number|null; deltas: Record<StatKey,number|null>; context: ID[]|null;
 gameVersion: string|null; date: string|null; note: string; source: 'verified'|'personal'|'community';
}
export interface TuningDraft { selected: ID[]; mode: BuildMode; objective: BuildObjective; owned: boolean; budget: number|null; version: string }
export interface TuningState { schemaVersion: 1; observations: TuningObservation[]; drafts: Record<ID,TuningDraft> }

export interface MarketReference {
 id: ID; name: string; category: PartCategory|null; section: string; vehicle_name: string|null;
 vehicle_id: ID|null; vehicle_match: string; shop_name: string|null; shop_id: ID|null;
 observed_price: number|null; base_price: number|null; deltas: Record<StatKey,number|null>;
 exclusive: true|null; game_version: null; installed_part_ids: null; date_observed: null;
 confidence: 'community'; needs_review: true; image_url: null; source: string;
}
export interface SavedBuild { id: ID; name: string; vehicleId: ID; draft: TuningDraft; observations: TuningObservation[]; completed: ID[]; createdAt: string }
export interface SavedGarage { schemaVersion: 1; builds: SavedBuild[] }

export interface MenuReference {
 id: ID; name: string; section: string; slot: string; minimum_observed_price: number|null;
 maximum_price: null; vehicle_id: null; shop_id: null; effects: null; game_version: null;
 image_url: null; price_kind: 'indicative_minimum'|'unknown'; confidence: 'community'; needs_review: true; source: string;
}
export interface IdentityAlias {
 historical_id: ID; preferred_profile_id: ID; status: 'same_name_candidate'; source: string; note: string;
}

export type NullableStats = Record<StatKey, number|null>;
export interface RacingMeasurement {
 vehicle_id: ID; source_id: string; stock: NullableStats; tuned: NullableStats;
 register_price:number|null; sell_value:number|null; specialist_shop_id:ID|null;
 source:string; game_version:null; confidence:'community'; needs_review:true; image_url:null;
}
export interface RacingStudyObservation {
 id:ID; vehicle_id:ID; name:string; category:PartCategory|null; context:string; price:number|null;
 deltas:NullableStats; road_rating_delta:number|null; shop_id:ID|null; availability:boolean|null;
 game_version:null; market_reference_ids:ID[]; technical_hashes:string[];
 confidence:'community'; needs_review:true; image_url:null; source:string;
}
export interface RacingKitComparison {vehicle_id:ID;name:string;kit_price:number;separate_parts_price:number;source:string;game_version:null}
export interface RacingAttribution {attribution:string;license:string;license_url:string;terms_url:string;checked_at:string}
export interface RacingStudy extends RacingAttribution {source:string;platform:string;mode:string;tested_versions:string[];period:string;items:RacingStudyObservation[];kit_comparisons:RacingKitComparison[]}
