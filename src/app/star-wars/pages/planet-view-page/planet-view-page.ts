import { Location } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PlanetView } from '../../components/planet-view/planet-view'; // Import View Component
import { planetResource } from '../../helpers'; // Import Resource
import { ModuleActivatedRoute } from '../../tokens';

@Component({
  selector: 'app-planet-view-page',
  imports: [PlanetView],
  templateUrl: './planet-view-page.html',
  styleUrl: './planet-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetViewPage {
  readonly id = input.required<string>();

  protected moduleRoute = inject(ModuleActivatedRoute);

  // ดึงข้อมูลดาวตาม ID
  protected readonly resource = planetResource(this.id).asReadonly();

  private readonly location = inject(Location);

  protected goBack(): void {
    this.location.back();
  }
}
