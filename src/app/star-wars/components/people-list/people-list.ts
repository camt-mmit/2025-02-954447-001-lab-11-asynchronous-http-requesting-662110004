// ไฟล์นี้คือ Component สำหรับแสดงรายการบุคคล (People list)
// เป็น "dumb component" รับ data มาและ render เท่านั้น ไม่มี business logic

import { ChangeDetectionStrategy, Component, Injector, inject, input } from '@angular/core';
// Injector - Angular dependency injection container
// inject - DI function แบบ functional
// input - signal-based @Input()

import { RouterLink } from '@angular/router';
// RouterLink directive สำหรับ navigation links ไปยัง person detail page

import { ExtractIdPipe } from '../../pipes/extract-id-pipe';
// Pipe ดึง ID จาก SWAPI URL เช่น "https://swapi.dev/api/people/1/" → "1"
// ใช้ใน template: {{ item.url | extractId }}

import { Person } from '../../types';
// TypeScript interface สำหรับข้อมูล Person จาก SWAPI

@Component({
  selector: 'app-people-list',
  imports: [RouterLink, ExtractIdPipe],
  // RouterLink: ทำให้ link navigate โดยไม่ reload
  // ExtractIdPipe: ดึง ID จาก URL ใน template
  templateUrl: './people-list.html',
  styleUrl: './people-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PeopleList {

  readonly data = input.required<readonly Person[]>();
  // รับ array ของ Person objects จาก parent component (PeopleListPage)
  // required: ต้องส่งมาเสมอ
  // readonly Person[]: immutable array (ไม่แก้ไขข้อมูล)

  private readonly injector = inject(Injector);
  // inject Injector ไว้เผื่อใช้ใน future (ตอนนี้ยังไม่ใช้งาน)
  // Injector มีประโยชน์เมื่อต้องการ inject service แบบ dynamic
}
