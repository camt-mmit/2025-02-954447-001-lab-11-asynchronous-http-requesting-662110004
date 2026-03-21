// ไฟล์นี้คือ Dumb (Presentational) Component สำหรับแสดงรายการ Calendar Events
// รับข้อมูลผ่าน input() เท่านั้น ไม่มี business logic หรือ service injection

import { DatePipe } from '@angular/common';
// DatePipe: Angular pipe สำหรับ format วันที่ (เช่น 'medium' → "Mar 16, 2026, 3:00 PM")

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
// ChangeDetectionStrategy: ควบคุม strategy การ detect changes
// Component: decorator สำหรับสร้าง Angular component
// input: signal-based input declaration (Angular 17+)

import { ExtractNestedDatePipe } from '../../pipes/pipes-pipe';
// Custom pipe สำหรับดึงค่า string จาก NestedDate (NestedDateTime หรือ NestedDateOnly)
// ใช้เพื่อแปลง { dateTime: '...' } หรือ { date: '...' } → plain string ก่อนส่งให้ DatePipe

import { EventResource } from '../../types/google/calendar';
// TypeScript interface สำหรับ Google Calendar Event resource

@Component({
  selector: 'app-events-list',
  // selector ที่ใช้ใน template: <app-events-list [data]="..." />

  imports: [ExtractNestedDatePipe, DatePipe],
  // นำเข้า pipes ที่ใช้ใน template:
  // - ExtractNestedDatePipe: แปลง NestedDate → string
  // - DatePipe: format string วันที่เป็น human-readable

  templateUrl: './event-list.html',
  // template HTML แสดง list ของ events

  styleUrl: './event-list.scss',
  // SCSS สำหรับ style เฉพาะ component นี้

  changeDetection: ChangeDetectionStrategy.OnPush,
  // OnPush: re-render เฉพาะเมื่อ input signal เปลี่ยน (ประหยัด performance)
  // เหมาะกับ dumb component เพราะ state ทั้งหมดมาจาก input
})
export class EventsList {
  // ชื่อ class: EventsList (ตาม convention: ชื่อ component ลงท้ายด้วย s สำหรับ list)

  readonly data = input.required<readonly EventResource[]>();
  // input signal ที่ต้องส่งค่าเสมอ (required)
  // ชนิด: readonly EventResource[] = array ของ Calendar Events (immutable)
  // readonly: ป้องกัน reassign ตัว signal
  // input.required<>: ถ้า parent ไม่ส่ง data Angular จะ throw error ที่ runtime
}
