// ไฟล์นี้คือ "Load Trigger" Component สำหรับ infinite scroll
// เมื่อ component นี้ถูก render (mount) จะ emit event "visible" ทันที
// ใช้ร่วมกับ @defer(on viewport) เพื่อสร้าง infinite scroll behavior

import { ChangeDetectionStrategy, Component, OnInit, output } from '@angular/core';
// ChangeDetectionStrategy.OnPush: ใช้ OnPush เพราะ component นี้ไม่มี state ภายใน
// Component: Angular component decorator
// OnInit: lifecycle hook interface ที่ต้อง implement ngOnInit()
// output: signal-based output/event emitter declaration (Angular 17+)

@Component({
  selector: 'app-load-trigger',
  // selector ที่ใช้ใน parent: <app-load-trigger (visible)="onVisible()" />

  imports: [],
  // ไม่ต้อง import อะไร component นี้เรียบง่ายมาก

  templateUrl: './load-trigger.html',
  // template ง่ายๆ แสดงข้อความ placeholder

  styleUrl: './load-trigger.scss',
  // styles เฉพาะ component นี้

  changeDetection: ChangeDetectionStrategy.OnPush,
  // OnPush: ไม่มี state ที่เปลี่ยนได้ภายใน จึงใช้ OnPush ได้เสมอ
})

export class LoadTrigger implements OnInit {
  // implements OnInit: ต้องมี ngOnInit() method

  readonly visible = output<void>();
  // output signal: emit event ชื่อ "visible" ไปยัง parent
  // ชนิด void: ไม่ส่งข้อมูลอะไร เพียงแจ้งว่า component นี้ถูก render แล้ว
  // readonly: ป้องกัน reassign

  ngOnInit(): void {
    // lifecycle hook: ถูกเรียกเมื่อ component ถูก initialize (mount ครั้งแรก)

    this.visible.emit();
    // emit event "visible" ทันทีที่ component ถูก render
    // parent (event-list-page) ฟัง (visible) แล้วเรียก getMore() เพื่อโหลด events หน้าต่อไป

    // Pattern การทำ infinite scroll:
    // 1. แสดง event list ปกติ
    // 2. ที่ท้าย list ใช้ @defer(on viewport) ครอบ <app-load-trigger>
    // 3. เมื่อผู้ใช้ scroll ลงมาถึงท้าย list → @defer render <app-load-trigger>
    // 4. <app-load-trigger> emit "visible" → parent โหลดข้อมูลหน้าต่อไป
    // 5. ข้อมูลใหม่ถูก append เข้า list → สร้าง <app-load-trigger> ใหม่ อีกครั้ง (วนไป)
  }
}
