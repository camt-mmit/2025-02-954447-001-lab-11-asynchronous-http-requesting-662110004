// ไฟล์นี้คือ Page component สำหรับแสดงรายละเอียดของ Film 1 เรื่อง
// โครงสร้างเหมือน PersonViewPage แต่ใช้ filmResource และ FilmView component

import { Location } from '@angular/common';
// Location service ให้ .back() เพื่อย้อนกลับ browser history

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FilmView } from '../../components/film-view/film-view';
// Component แสดงรายละเอียด Film (characters, planets, metadata)

import { filmResource } from '../../helpers';
// สร้าง httpResource สำหรับดึง Film data ตาม id

import { ModuleActivatedRoute } from '../../tokens';
// ActivatedRoute ของ module root เพื่อ relative navigation ใน FilmView

@Component({
  selector: 'app-film-view-page',
  imports: [FilmView],
  templateUrl: './film-view-page.html',
  styleUrl: './film-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmViewPage {

  readonly id = input.required<string>();
  // รับ route parameter :id จาก URL เช่น /star-wars/films/1 → id = "1"
  // required: ต้องมีค่าเสมอ

  protected moduleRoute = inject(ModuleActivatedRoute);
  // inject ActivatedRoute ของ StarWarsRoot เพื่อส่งต่อให้ FilmView
  // FilmView ต้องการเพื่อ navigate ไป /star-wars/people/:id และ /star-wars/planets/:id

  protected readonly resource = filmResource(this.id).asReadonly();
  // httpResource ที่ track this.id signal
  // re-fetch อัตโนมัติเมื่อ id เปลี่ยน

  private readonly location = inject(Location);

  protected goBack(): void {
    // ย้อนกลับหน้าก่อนหน้า (browser history back)
    this.location.back();
  }
}
