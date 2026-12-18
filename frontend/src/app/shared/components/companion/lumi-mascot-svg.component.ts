import { Component, Input } from '@angular/core';
import { MascotSpecies } from '../../../core/models/api.models';
import { CompanionMood, EquippedCosmeticKeys, SPECIES_META } from './companion.models';
import { MascotDefsComponent } from './mascot-defs.component';

@Component({
  selector: 'lumi-mascot-svg',
  standalone: true,
  imports: [MascotDefsComponent],
  templateUrl: './lumi-mascot-svg.component.html',
  styles: [`
    :host { display: block; width: 100%; height: 100%; }
    .mascot-svg { width: 100%; height: 100%; overflow: visible; }
    .anim-torso { transform-origin: 140px 230px; animation: breathe 3.8s ease-in-out infinite; }
    .anim-head { transform-origin: 140px 148px; animation: headBob 3.8s ease-in-out infinite; }
    .anim-tail { transform-origin: 180px 226px; animation: tailWag 2.6s ease-in-out infinite; }
    .anim-blink { transform-origin: 140px 122px; animation: eyeBlink 4.5s ease-in-out infinite; }
    .wave-arm { transform-origin: 104px 186px; animation: pawWave 0.75s ease-in-out infinite alternate; }
    .fx-float { animation: floatUp 1.3s ease-in-out infinite alternate; }

    .mood-petting .anim-head { animation: squishHappy 0.6s ease-in-out infinite alternate; }
    .mood-petting .anim-tail { animation: tailWag 0.45s ease-in-out infinite; }
    .mood-happy .character-rig { animation: happySway 0.85s ease-in-out infinite alternate; }
    .mood-celebrate .character-rig { animation: celebrateLeap 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) infinite alternate; }
    .mood-celebrate .ground-shadow { transform-origin: 140px 266px; animation: shadowShrink 0.72s ease-in-out infinite alternate; }
    .mood-sleepy .anim-head { animation: sleepySway 5.5s ease-in-out infinite; }
    .mood-surprised .character-rig { animation: startleJump 0.45s ease-out; }

    @keyframes breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.025) scaleX(1.012); } }
    @keyframes headBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.5px); } }
    @keyframes tailWag { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(9deg); } }
    @keyframes pawWave { 0% { transform: rotate(-6deg); } 100% { transform: rotate(10deg); } }
    @keyframes eyeBlink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.08); } }
    @keyframes squishHappy { 0% { transform: scale(1, 1); } 100% { transform: scale(1.04, 0.96) translateY(3px); } }
    @keyframes happySway { 0% { transform: rotate(-2deg) translateY(0); } 100% { transform: rotate(2deg) translateY(-3px); } }
    @keyframes celebrateLeap { 0% { transform: translateY(0) scale(1.02, 0.97); } 100% { transform: translateY(-20px) scale(0.98, 1.03); } }
    @keyframes shadowShrink { 0% { transform: scaleX(1); opacity: 0.2; } 100% { transform: scaleX(0.68); opacity: 0.1; } }
    @keyframes sleepySway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
    @keyframes startleJump { 0% { transform: translateY(0); } 40% { transform: translateY(-10px); } 100% { transform: translateY(0); } }
    @keyframes floatUp { 0% { transform: translateY(0); opacity: 0.85; } 100% { transform: translateY(-6px); opacity: 1; } }
  `]
})
export class LumiMascotSvgComponent {
  @Input({ required: true }) species!: MascotSpecies;
  @Input() mood: CompanionMood = 'IDLE';
  @Input() equipped: EquippedCosmeticKeys = {};
  @Input() showHabitat = true;
  @Input() name = 'Companion';

  get ariaLabel(): string {
    return `${this.name}, ${SPECIES_META[this.species].archetype} (${SPECIES_META[this.species].label}), feeling ${this.mood.toLowerCase()}`;
  }
}