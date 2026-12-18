import { Component, Input } from '@angular/core';
import { MascotSpecies } from '../../core/models/api.models';

@Component({
  selector: 'lumi-mascot-avatar',
  standalone: true,
  template: `<div class="mascot-orb" [class]="species.toLowerCase()" [class.large]="size === 'lg'"><span>{{ emoji }}</span></div>`,
  styles: [`
    .mascot-orb { width: 4rem; height: 4rem; border-radius: 22px; display: inline-flex; align-items: center; justify-content: center; border: 2px solid #fff; box-shadow: 0 8px 20px rgba(108,114,247,0.2); font-size: 2rem; }
    .mascot-orb.large { width: 5.5rem; height: 5.5rem; font-size: 2.8rem; }
    .puppy { background: linear-gradient(135deg, #ffe7c2, #ffd0a6); }
    .kitty { background: linear-gradient(135deg, #ffd6e8, #e6d7ff); }
    .teddy { background: linear-gradient(135deg, #f3dec9, #e2c1a0); }
    .panda { background: linear-gradient(135deg, #d7f5ee, #d9e6ff); }
  `]
})
export class LumiMascotAvatarComponent {
  @Input({ required: true }) species!: MascotSpecies;
  @Input() size: 'md' | 'lg' = 'md';
  get emoji(): string {
    return { PUPPY: '🐶', KITTY: '🐱', TEDDY: '🧸', PANDA: '🐼' }[this.species];
  }
}