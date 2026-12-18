import { Component, Input } from '@angular/core';
import { MascotSpecies } from '../../core/models/api.models';
import { LumiMascotSvgComponent } from './companion/lumi-mascot-svg.component';

@Component({
  selector: 'lumi-mascot-avatar',
  standalone: true,
  imports: [LumiMascotSvgComponent],
  template: `
    <div class="avatar-frame" [class.large]="size === 'lg'">
      <lumi-mascot-svg [species]="species" [showHabitat]="true" />
    </div>
  `,
  styles: [`
    .avatar-frame { width: 4.5rem; height: 4.5rem; border-radius: 22px; overflow: hidden; border: 2px solid #ffffff; box-shadow: 0 8px 20px rgba(68, 76, 158, 0.14); flex-shrink: 0; }
    .avatar-frame.large { width: 6.25rem; height: 6.25rem; border-radius: 26px; }
  `]
})
export class LumiMascotAvatarComponent {
  @Input({ required: true }) species!: MascotSpecies;
  @Input() size: 'md' | 'lg' = 'md';
}