import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VideoScrollExpandComponent } from '../shared/video-scroll-expand/video-scroll-expand.component';
import { TopServicesComponent } from '../shared/top-services/top-services.component';
import { SplitServiceRevealComponent } from '../shared/split-service-reveal/split-service-reveal.component';
import { RealmIntroComponent } from '../shared/realm-intro/realm-intro.component';
import { SagaParticlesComponent } from '../shared/saga-particles/saga-particles.component';
import { ParticleWorldsComponent } from '../shared/particle-worlds/particle-worlds.component';
import { CinematicHeroComponent } from '../shared/cinematic-hero/cinematic-hero.component';
import { GameSpotlightsComponent } from '../shared/game-spotlights/game-spotlights.component';

@Component({
  selector: 'app-home-component',
  standalone: true,
  imports: [CommonModule, RouterLink, VideoScrollExpandComponent, TopServicesComponent, SplitServiceRevealComponent, ParticleWorldsComponent, SagaParticlesComponent, RealmIntroComponent, CinematicHeroComponent, GameSpotlightsComponent],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {




}
