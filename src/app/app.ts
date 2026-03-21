// ไฟล์นี้คือ Root Component ของแอปพลิเคชัน
// เป็น component แรกสุดที่ Angular render ลงใน <app-root> ใน index.html

import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
// ChangeDetectionStrategy - กำหนดวิธีที่ Angular ตรวจสอบการเปลี่ยนแปลง
// Component - decorator ที่ทำให้ class กลายเป็น Angular component
// signal - ฟังก์ชัน reactive ของ Angular สำหรับสร้าง state ที่ track การเปลี่ยนแปลงได้

import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
// RouterLink - directive ให้ <a> tag navigate โดยไม่ reload หน้า
// RouterLinkActive - directive เพิ่ม CSS class เมื่อ link นั้น active (URL ตรงกับ link)
// RouterOutlet - placeholder ที่ Angular inject component ที่ match กับ route ปัจจุบัน

@Component({
  selector: 'app-root',
  // CSS selector ที่ใช้ใส่ component ลงใน HTML เช่น <app-root></app-root> ใน index.html

  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  // standalone component ต้องประกาศ imports ที่ใช้ใน template เองทุกตัว

  templateUrl: './app.html',
  // ชี้ไปยังไฟล์ HTML template

  styleUrl: './app.scss',
  // ชี้ไปยังไฟล์ SCSS สำหรับ style ของ component นี้

  changeDetection: ChangeDetectionStrategy.OnPush,
  // OnPush: Angular จะ re-render เฉพาะเมื่อ input/signal เปลี่ยน
  // ดีกว่า Default ที่ check ทุกครั้ง เพิ่ม performance
})
export class App {
  // ประกาศ class เป็น public ให้ Angular bootstrapApplication() ใช้งานได้

  protected readonly title = signal('Week #11 - #14');
  // signal คือ reactive state ที่เมื่อค่าเปลี่ยน Angular จะ update template อัตโนมัติ
  // 'protected' เพราะใช้แค่ใน template และ subclass ไม่ใช่ public API
  // 'readonly' ป้องกันไม่ให้ assign signal ตัวใหม่ (แต่ยังเรียก .set() เพื่อเปลี่ยนค่าได้)
  // ค่าเริ่มต้น = 'Week #11' แสดงบน template ด้วย {{ title() }}
}


