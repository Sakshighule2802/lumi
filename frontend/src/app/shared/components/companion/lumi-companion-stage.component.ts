import { Component, Input, OnChanges, signal } from '@angular/core';
import { MascotSpecies } from '../../../core/models/api.models';
import { CosmeticDto } from '../../../core/models/growth-adventure.models';
import {
  CompanionMood, EquippedCosmeticKeys, SPECIES_META,
  extractEquippedKeys, getHabitatAssetUrl, getPoseAssetUrl, getWearableAssetUrl
} from './companion.models';
import { LumiMascotSvgComponent } from './lumi-mascot-svg.component';

@Component({
  selector: 'lumi-companion-stage',
  standalone: true,
  imports: [LumiMascotSvgComponent],
  template: `
    <div class="stage-wrap" [class]="'stage-wrap size-' + size">
      @if (activeSpeech()) {
        <div class="speech-bubble" role="status" aria-live="polite">{{ activeSpeech() }}</div>
      }
      <button
        type="button"
        class="stage-btn"
        [disabled]="!interactive"
        [attr.aria-label]="interactive ? 'Pet ' + displayName : displayName"
        (click)="petCompanion()">
        @if (!rasterMissing()) {
          <div class="raster-stage" [class]="'raster-stage mood-' + effectiveMood().toLowerCase()">
            @if (showHabitat) {
              <img [src]="habitatSrc()" alt="" class="layer bg-layer" (error)="onHabitatError($event)" />
            }
            <img [src]="poseSrc()" [alt]="displayName" class="layer pose-layer" (error)="rasterMissing.set(true)" />
            @if (equippedKeys().OUTFIT) {
              <img [src]="wearableSrc(equippedKeys().OUTFIT!)" alt="" class="layer" (error)="hideImg($event)" />
            }
            @if (equippedKeys().ACCESSORY) {
              <img [src]="wearableSrc(equippedKeys().ACCESSORY!)" alt="" class="layer" (error)="hideImg($event)" />
            }
            @if (equippedKeys().HAT) {
              <img [src]="wearableSrc(equippedKeys().HAT!)" alt="" class="layer" (error)="hideImg($event)" />
            }
          </div>
        } @else {
          <lumi-mascot-svg
            [species]="species"
            [name]="displayName"
            [mood]="effectiveMood()"
            [equipped]="equippedKeys()"
            [showHabitat]="showHabitat" />
        }
      </button>
      @if (interactive) {
        <span class="pet-hint">Tap to pet {{ displayName }}</span>
      }
    </div>
  `,
  styles: [`
    .stage-wrap { position: relative; display: inline-flex; flex-direction: column; align-items: center; gap: 0.45rem; }
    .stage-btn {
      padding: 0; border: 2px solid rgba(255, 255, 255, 0.92); border-radius: 36px; overflow: hidden;
      background: linear-gradient(155deg, #eceeff, #e3f3ff); cursor: pointer;
      box-shadow: 0 14px 32px rgba(68, 76, 158, 0.14);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .stage-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 18px 38px rgba(68, 76, 158, 0.2); }
    .stage-btn:disabled { cursor: default; }
    .size-sm .stage-btn { width: 96px; height: 96px; border-radius: 26px; }
    .size-md .stage-btn { width: 156px; height: 156px; border-radius: 32px; }
    .size-lg .stage-btn { width: 210px; height: 210px; border-radius: 38px; }
    .size-hero .stage-btn { width: 252px; height: 252px; border-radius: 42px; }
    .raster-stage { position: relative; width: 100%; height: 100%; }
    .layer { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
    .speech-bubble {
      padding: 0.48rem 0.9rem; border-radius: 16px;
      background: rgba(255, 255, 255, 0.95); border: 1px solid rgba(104, 110, 245, 0.22);
      box-shadow: 0 6px 18px rgba(68, 76, 158, 0.1);
      font-size: 0.83rem; font-weight: 600; color: var(--lumi-text-primary);
      text-align: center; max-width: 245px;
    }
    .pet-hint { font-size: 0.75rem; font-weight: 600; color: var(--lumi-text-muted); }
  `]
})
export class LumiCompanionStageComponent implements OnChanges {
  @Input({ required: true }) species!: MascotSpecies;
  @Input() displayName = 'Lumi';
  @Input() mood: CompanionMood = 'IDLE';
  @Input() speech?: string;
  @Input() cosmetics: CosmeticDto[] | null = null;
  @Input() interactive = true;
  @Input() showHabitat = true;
  @Input() size: 'sm' | 'md' | 'lg' | 'hero' = 'lg';

  private readonly temporaryMood = signal<CompanionMood | null>(null);
  private readonly temporarySpeech = signal<string | null>(null);
  readonly equippedKeys = signal<EquippedCosmeticKeys>({});
  readonly rasterMissing = signal(false);
  private petTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly petLines = [
    'Hehe, that tickles! ✨',
    'Purr~ Best buddies forever! 💖',
    'Yay! Ready for our next goal! 🌱',
    'Warm pats give me energy! ⭐'
  ];

  ngOnChanges(): void {
    this.equippedKeys.set(extractEquippedKeys(this.cosmetics));
    this.rasterMissing.set(false);
  }

  effectiveMood(): CompanionMood { return this.temporaryMood() ?? this.mood; }
  activeSpeech(): string { return this.temporarySpeech() ?? this.speech ?? SPECIES_META[this.species].greeting; }
  poseSrc(): string { return getPoseAssetUrl(this.species, this.effectiveMood()); }
  wearableSrc(key: string): string { return getWearableAssetUrl(this.species, key); }
  habitatSrc(): string { return getHabitatAssetUrl(this.equippedKeys().BACKGROUND); }
  hideImg(e: Event): void { (e.target as HTMLImageElement).style.display = 'none'; }
  onHabitatError(e: Event): void { (e.target as HTMLImageElement).style.display = 'none'; }

  petCompanion(): void {
    if (!this.interactive) return;
    if (this.petTimer) clearTimeout(this.petTimer);
    const line = this.petLines[Math.floor(Math.random() * this.petLines.length)];
    this.temporaryMood.set('PETTING');
    this.temporarySpeech.set(line);
    this.petTimer = setTimeout(() => {
      this.temporaryMood.set(null);
      this.temporarySpeech.set(null);
    }, 2400);
  }
}