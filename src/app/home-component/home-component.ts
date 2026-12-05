import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
// import { VideoScrollExpandComponent } from '../shared/video-scroll-expand/video-scroll-expand.component';   // section commented out for now
import { TopServicesComponent } from '../shared/top-services/top-services.component';
import { SplitServiceRevealComponent } from '../shared/split-service-reveal/split-service-reveal.component';
import { SagaParticlesComponent } from '../shared/saga-particles/saga-particles.component';
import { ParticleWorldsComponent } from '../shared/particle-worlds/particle-worlds.component';
import { CinematicHeroComponent } from '../shared/cinematic-hero/cinematic-hero.component';
import { GameSpotlightsComponent } from '../shared/game-spotlights/game-spotlights.component';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule, RouterLink, TopServicesComponent, SplitServiceRevealComponent, ParticleWorldsComponent, SagaParticlesComponent, CinematicHeroComponent, GameSpotlightsComponent],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {




}
