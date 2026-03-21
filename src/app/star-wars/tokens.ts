// ไฟล์นี้กำหนด Injection Token พิเศษสำหรับ Star Wars module
// ใช้สำหรับ inject ActivatedRoute ของ module root เข้าไปใน deep child components

import { InjectionToken } from '@angular/core';
// InjectionToken ใช้สร้าง token สำหรับ dependency injection
// ใช้เมื่อไม่มี class ที่จะใช้เป็น token (เช่น inject interface หรือ value ธรรมดา)

import { ActivatedRoute } from '@angular/router';
// ActivatedRoute คือ service ที่ให้ข้อมูลเกี่ยวกับ route ปัจจุบัน
// (params, query params, url, data ฯลฯ)

export const ModuleActivatedRoute = new InjectionToken<ActivatedRoute>('module-route');
// สร้าง token ชื่อ 'module-route' ที่เก็บ ActivatedRoute ของ module root
//
// ทำไมต้องมี token นี้?
// - ใน PersonView component ต้องการ navigate ไป ['planets', id] relative ถึง /star-wars
// - แต่ PersonView อยู่ deep ใน component tree ดึง ActivatedRoute ตรงๆ จะได้ route ของ PersonViewPage
// - ด้วย token นี้ StarWarsRoot สามารถ provide ActivatedRoute ของตัวเองให้ child ทั้งหมด inject ได้



