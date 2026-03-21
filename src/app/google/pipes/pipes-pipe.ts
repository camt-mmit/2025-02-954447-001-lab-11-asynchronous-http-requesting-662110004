// ไฟล์นี้ประกาศ Angular Pipe สำหรับแปลง NestedDate → plain date/datetime string
// ใช้ใน template ของ event-list เพื่อดึงค่าวันที่จาก Google Calendar NestedDate object

import { Pipe, PipeTransform } from '@angular/core';
// Pipe: decorator สำหรับสร้าง Angular pipe
// PipeTransform: interface ที่ต้อง implement transform() method

import { extractNestedDate } from '../helpers/google/calendar';
// helper function ที่ทำการแปลง NestedDate → string จริงๆ
// แยก logic ออกจาก pipe เพื่อให้ test และ reuse ได้ง่ายกว่า

import { NestedDate } from '../types/google/calendar';
// NestedDate = NestedDateTime | NestedDateOnly
// NestedDateTime: { dateTime: string; timeZone: string }
// NestedDateOnly: { date: string; timeZone: string }

@Pipe({
  name: 'extractNestedDate',
  // ชื่อ pipe ที่ใช้ใน template: {{ value | extractNestedDate }}
  // หรือ chain กับ pipe อื่น: {{ value | extractNestedDate | date: 'medium' }}
})
export class ExtractNestedDatePipe implements PipeTransform {
  // implements PipeTransform: ต้องมี transform() method

  transform(value: NestedDate): string {
    // transform() คือ method หลักของ pipe
    // Angular เรียก transform() ทุกครั้งที่ค่า value เปลี่ยน (change detection)

    // value: NestedDate — input ที่ส่งเข้ามา (ซ้าย | ของ pipe operator)
    // คืน string: date หรือ dateTime string ที่สามารถนำไปใช้ต่อได้
    //   เช่น "2026-03-16" (All Day) หรือ "2026-03-16T15:00:00Z" (specific time)

    return extractNestedDate(value);
    // delegate ไปยัง helper function extractNestedDate()
    // ถ้า value มี .dateTime → คืน dateTime string
    // ถ้า value มี .date → คืน date string
    // ถ้าทั้งคู่ไม่มี → คืน '' (empty string)
  }
}
