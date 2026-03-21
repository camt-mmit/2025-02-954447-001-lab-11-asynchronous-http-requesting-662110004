// ไฟล์นี้กำหนด Angular Pipe สำหรับดึง ID จาก SWAPI URL
// ใช้ใน HTML template ด้วย syntax: {{ url | extractId }}

import { Pipe, PipeTransform } from '@angular/core';
// Pipe decorator ทำให้ class กลายเป็น Angular Pipe
// PipeTransform interface บังคับให้มี transform() method

import { extractId } from '../helpers';
// นำเข้า utility function ที่ดึง ID จาก URL

@Pipe({
  name: 'extractId',
  // ชื่อ pipe ที่ใช้ใน template: {{ url | extractId }}
  // pure pipe (default) = คำนวณใหม่เฉพาะเมื่อ input เปลี่ยน
})
export class ExtractIdPipe implements PipeTransform {
  // implement PipeTransform บังคับให้มี transform() method

  transform(value: string | null): string | null {
    // value คือ URL จาก SWAPI เช่น "https://swapi.dev/api/people/1/"
    // return: ID string เช่น "1" หรือ null ถ้า value เป็น null

    if (value === null) {
      return null;
      // ถ้า URL เป็น null (เช่น homeworld: null) return null ป้องกัน error
    } else {
      return extractId(value);
      // ดึง ID จาก URL เช่น "https://swapi.dev/api/people/1/" → "1"
    }
  }
}
