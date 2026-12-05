import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-top-services',
  standalone: true,
  templateUrl: './top-services.component.html',
  styleUrls: ['./top-services.component.scss']
})
export class TopServicesComponent {
  readonly services = [
    {
      title: 'Game art & visual development',
      description: 'We craft immersive worlds through concept art, environments and visuals that define the soul of the game.',
      image: 'assets/images/web/svc-art.jpg',
      tags: ['PC', 'Console', 'Mobile'],
    },
    {
      title: 'Animation & technical art',
      description: 'We bring characters and systems to life with fluid animation and optimised technical artistry.',
      image: 'assets/images/web/svc-animation.jpg',
      tags: ['Real-time', 'Cinematic', 'Gameplay'],
    },
    {
      title: 'Game design & development',
      description: 'We design and build gameplay where mechanics, story and player choice merge seamlessly.',
      image: 'assets/images/web/svc-design.jpg',
      tags: ['Unity', 'Unreal', 'Custom engine'],
    },
    {
      title: 'Web & digital platforms',
      description: 'We design and develop modern, responsive websites that deliver performance, clarity and a seamless experience.',
      image: 'assets/images/web/svc-web.jpg',
      tags: ['Angular', 'Git', 'UI/UX'],
    },
  ];

  active = signal(0);
}
