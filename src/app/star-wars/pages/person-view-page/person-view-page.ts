// ไฟล์นี้คือ Page component สำหรับแสดงรายละเอียดของ Person 1 คน
// รับ id จาก URL route parameter และดึงข้อมูลจาก SWAPI

import { Location } from '@angular/common';
// Location service ให้ interface กับ browser URL history
// ใช้ .back() เพื่อย้อนกลับหน้าก่อนหน้า (เหมือนกด Back ใน browser)

import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PersonView } from '../../components/person-view/person-view';
// Component แสดงรายละเอียด Person (รับ data object เป็น input)

import { personResource } from '../../helpers';
// สร้าง httpResource สำหรับดึงข้อมูล person ตาม id

import { ModuleActivatedRoute } from '../../tokens';
// Injection token สำหรับ ActivatedRoute ของ module root (StarWarsRoot)
// ใช้ใน PersonView เพื่อ navigate ไป related resources (planets, films)

@Component({
  selector: 'app-person-view-page',
  imports: [PersonView],
  // นำเข้า PersonView component ที่ใช้ใน template
  templateUrl: './person-view-page.html',
  styleUrl: './person-view-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class PersonViewPage {

  readonly id = input.required<string>();
  // รับ route parameter :id จาก URL เช่น /star-wars/people/1 → id = "1"
  // .required เพราะ id ต้องมีเสมอ (ถ้าไม่มีจะ throw error ตอน development)

  protected moduleRoute = inject(ModuleActivatedRoute);
  // inject ActivatedRoute ของ StarWarsRoot (module root)
  // ส่งต่อให้ PersonView component เพื่อ navigate relative ไปยัง sibling routes

  protected readonly resource = personResource(this.id).asReadonly();
  // สร้าง httpResource ที่ดึงข้อมูล person จาก API
  // this.id เป็น signal function: () => string
  // เมื่อ id เปลี่ยน (navigate ไป person ใหม่) Angular จะ re-fetch อัตโนมัติ
  // .asReadonly() ป้องกันการ reload จากภายนอก

  private readonly location = inject(Location);
  // inject Location service

  protected goBack(): void {
    // เรียกเมื่อกดปุ่ม Back - ย้อนกลับหน้าก่อนหน้าใน browser history
    this.location.back();
  }
}
