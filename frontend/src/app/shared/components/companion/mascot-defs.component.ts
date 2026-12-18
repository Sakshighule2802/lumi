import { Component } from '@angular/core';

@Component({
  selector: '[lumi-mascot-defs]',
  standalone: true,
  template: `
    <svg:defs>
      <svg:linearGradient id="lumiBgSky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#d7ddff" />
        <stop offset="56%" stop-color="#edf2ff" />
        <stop offset="100%" stop-color="#e3f3ff" />
      </svg:linearGradient>
      <svg:linearGradient id="lumiBgMeadow" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#fff4d4" />
        <stop offset="52%" stop-color="#e6faef" />
        <stop offset="100%" stop-color="#b5e8cf" />
      </svg:linearGradient>
      <svg:radialGradient id="lumiHalo" cx="50%" cy="44%" r="48%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
        <stop offset="68%" stop-color="#fff3b8" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </svg:radialGradient>

      <!-- Puppy (Sunny Meadow Scout) -->
      <svg:radialGradient id="pupCream" cx="40%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#fffdf9" /><stop offset="68%" stop-color="#f8ead4" /><stop offset="100%" stop-color="#e5caa6" />
      </svg:radialGradient>
      <svg:linearGradient id="pupCaramel" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#e7ba8a" /><stop offset="100%" stop-color="#c69360" />
      </svg:linearGradient>
      <svg:linearGradient id="pupEar" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#7d523a" /><stop offset="100%" stop-color="#4e3020" />
      </svg:linearGradient>

      <!-- Kitty (Starlight Familiar) -->
      <svg:radialGradient id="kitPearl" cx="38%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff" /><stop offset="60%" stop-color="#eeeaff" /><stop offset="100%" stop-color="#d2f1ed" />
      </svg:radialGradient>
      <svg:linearGradient id="kitInnerEar" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#cfc0ff" /><stop offset="100%" stop-color="#ffc2dc" />
      </svg:linearGradient>

      <!-- Teddy (Hearthside Artisan) -->
      <svg:radialGradient id="tedFur" cx="38%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#f2d6b4" /><stop offset="66%" stop-color="#d9ae80" /><stop offset="100%" stop-color="#b68354" />
      </svg:radialGradient>
      <svg:radialGradient id="tedVanilla" cx="50%" cy="40%" r="62%">
        <stop offset="0%" stop-color="#fffaf2" /><stop offset="100%" stop-color="#efd7b8" />
      </svg:radialGradient>

      <!-- Panda (Bamboo Sage Apprentice) -->
      <svg:radialGradient id="panWhite" cx="38%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff" /><stop offset="72%" stop-color="#f0f4fc" /><stop offset="100%" stop-color="#d8e1f2" />
      </svg:radialGradient>
      <svg:linearGradient id="panCharcoal" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#3b4059" /><stop offset="100%" stop-color="#212536" />
      </svg:linearGradient>

      <!-- Eyes & Wearables -->
      <svg:radialGradient id="eyeIris" cx="45%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#4f3324" /><stop offset="62%" stop-color="#221612" /><stop offset="100%" stop-color="#8a5a2b" />
      </svg:radialGradient>
      <svg:radialGradient id="cheekWarmth" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ff9ab8" stop-opacity="0.34" /><stop offset="100%" stop-color="#ff9ab8" stop-opacity="0" />
      </svg:radialGradient>
      <svg:linearGradient id="goldCrown" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff4b0" /><stop offset="55%" stop-color="#ffd059" /><stop offset="100%" stop-color="#e89f1e" />
      </svg:linearGradient>
      <svg:linearGradient id="lavScarf" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#848aff" /><stop offset="50%" stop-color="#b5b9ff" /><stop offset="100%" stop-color="#6e74f2" />
      </svg:linearGradient>
      <svg:linearGradient id="mintVest" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dff8f1" /><stop offset="100%" stop-color="#e3e4ff" />
      </svg:linearGradient>
    </svg:defs>
  `
})
export class MascotDefsComponent {}