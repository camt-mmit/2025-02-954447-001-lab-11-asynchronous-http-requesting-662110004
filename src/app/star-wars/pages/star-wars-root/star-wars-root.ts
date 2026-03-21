// ไฟล์นี้คือ Root Component ของ Star Wars module
// ทำหน้าที่เป็น layout wrapper: แสดง navigation bar และ router-outlet

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
// ChangeDetectionStrategy - กำหนดวิธี detect changes
// Component - decorator สร้าง Angular component
// inject - function สำหรับ dependency injection (แทน constructor injection)

import { ActivatedRoute, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
// ActivatedRoute - service ที่ให้ข้อมูล route ปัจจุบัน (params, queryParams, url)
// RouterLink - directive สำหรับ navigation link ที่ไม่ reload
// RouterLinkActive - เพิ่ม CSS class เมื่อ link active
// RouterOutlet - placeholder inject child component

import { ModuleActivatedRoute } from '../../tokens';
// Custom injection token สำหรับ provide ActivatedRoute ของ module root ให้ deep children

@Component({
  selector: 'app-star-wars-root',
  // ชื่อ element ใน HTML template

  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  // directives ที่ใช้ใน template

  templateUrl: './star-wars-root.html',
  styleUrl: './star-wars-root.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // ใช้ OnPush เพื่อ performance - re-render เมื่อ input/signal เปลี่ยนเท่านั้น

  providers: [
    // providers ใน component นี้จะมีชีวิตเฉพาะใน component tree นี้ (ไม่ใช่ global)
    {
      provide: ModuleActivatedRoute,
      // ลงทะเบียน ModuleActivatedRoute token
      useFactory: () => inject(ActivatedRoute),
      // factory function ที่ inject ActivatedRoute ของ StarWarsRoot
      // ทำให้ PersonView, FilmView, PlanetView สามารถ inject ActivatedRoute ของ module root
      // เพื่อ navigate relative ไปยัง sibling routes (people, films, planets)
    },
  ],
})
export class StarWarsRoot {}
// Class ว่างเปล่า ไม่มี logic
// หน้าที่ทั้งหมดอยู่ที่ template (nav) และ providers (ModuleActivatedRoute)
