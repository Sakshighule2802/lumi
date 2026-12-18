import { MascotSpecies } from '../../../core/models/api.models';
import { CosmeticDto } from '../../../core/models/growth-adventure.models';

export type CompanionMood = 'IDLE' | 'PETTING' | 'HAPPY' | 'CELEBRATE' | 'SLEEPY' | 'SURPRISED';

export interface EquippedCosmeticKeys {
  HAT?: string;
  OUTFIT?: string;
  ACCESSORY?: string;
  BACKGROUND?: string;
}

export function extractEquippedKeys(cosmetics: CosmeticDto[] | null | undefined): EquippedCosmeticKeys {
  const map: EquippedCosmeticKeys = {};
  if (!cosmetics) return map;
  for (const item of cosmetics) {
    if (item.equipped) map[item.slot] = item.assetKey;
  }
  return map;
}

export function getPoseAssetUrl(species: MascotSpecies, mood: CompanionMood): string {
  const s = species.toLowerCase();
  const file = mood === 'IDLE' ? `${s}-base-idle.webp` : `${s}-pose-${mood.toLowerCase()}.webp`;
  return `assets/companions/${s}/${file}`;
}

export function getWearableAssetUrl(species: MascotSpecies, assetKey: string): string {
  return `assets/companions/${species.toLowerCase()}/${assetKey}.webp`;
}

export function getHabitatAssetUrl(bgKey?: string): string {
  const key = bgKey || 'bg-starlit-terrace';
  return `assets/habitats/${key}.webp`;
}

export const SPECIES_META: Record<MascotSpecies, { label: string; archetype: string; greeting: string }> = {
  PUPPY: { label: 'Puppy', archetype: 'Sunny Meadow Scout', greeting: 'Woof! Ready to water our Money Garden?' },
  KITTY: { label: 'Kitty', archetype: 'Starlight Familiar', greeting: 'Purr~ Every small habit weaves starlight!' },
  TEDDY: { label: 'Teddy', archetype: 'Hearthside Artisan', greeting: 'Warm hugs! Steady steps build lasting dreams.' },
  PANDA: { label: 'Panda', archetype: 'Bamboo Sage Apprentice', greeting: 'Deep breath~ Let us grow mindfully today.' }
};