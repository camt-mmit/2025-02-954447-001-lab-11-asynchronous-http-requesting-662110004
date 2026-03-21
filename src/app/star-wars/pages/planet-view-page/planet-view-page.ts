// ไฟล์นี้คือ Page component สำหรับแสดงรายละเอียดของดาวเคราะห์ 1 ดวง
// โครงสร้างเหมือน PersonViewPage และ FilmViewPage

import { Location } from '@angular/common';
// Location service สำหรับ browser history navigation

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { PlanetView } from '../../components/planet-view/planet-view';
// Component แสดงรายละเอียด Planet (residents, films, metadata)

import { planetResource } from '../../helpers';
// httpResource สำหรับดึงข้อมูลดาวเคราะห์ตาม id

import { ModuleActivatedRoute } from '../../tokens';
// ActivatedRoute ของ module root สำหรับ relative navigation ใน PlanetView

@Component({
  selector: 'app-planet-view-page',
  imports: [PlanetView],
  templateUrl: './planet-view-page.html',
  styleUrl: './planet-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanetViewPage {

  readonly id = input.required<string>();
  // รับ route parameter :id จาก URL เช่น /star-wars/planets/1 → id = "1"

  protected moduleRoute = inject(ModuleActivatedRoute);
  // inject ActivatedRoute ของ StarWarsRoot เพื่อส่งให้ PlanetView
  // PlanetView ใช้ navigate ไป /star-wars/people/:id (residents)

  protected readonly resource = planetResource(this.id).asReadonly();
  // httpResource ที่ดึง Planet data ตาม id
  // re-fetch อัตโนมัติเมื่อ id เปลี่ยน

  private readonly location = inject(Location);

  protected goBack(): void {
    // ย้อนกลับหน้าก่อนหน้า
    this.location.back();
  }
}



