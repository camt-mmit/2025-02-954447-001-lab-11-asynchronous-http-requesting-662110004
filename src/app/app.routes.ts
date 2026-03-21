// ไฟล์นี้กำหนด routing หลักของแอปพลิเคชัน (Root-level routes)
// ทุก URL path จะถูก map กับ component หรือ module ที่นี่

import { Routes } from '@angular/router';
// Routes คือ type array ของ route definition objects

export const routes: Routes = [
  // export เพื่อให้ app.config.ts นำไปใช้กับ provideRouter()

  { path: '', redirectTo: 'star-wars', pathMatch: 'full' },
  // เมื่อ URL เป็น "" (root) ให้ redirect ไปที่ /star-wars
  // pathMatch: 'full' หมายถึงต้อง match ทั้ง path (ไม่ใช่แค่ prefix)

  { path: 'star-wars', loadChildren: () => import('./star-wars/routes') },
  // เมื่อ URL ขึ้นต้นด้วย /star-wars ให้โหลด routes จาก star-wars module
  // loadChildren ทำ lazy loading: โหลด module เฉพาะเมื่อ user navigate มา (ไม่โหลดตอนเริ่มแอป)
  // import() แบบ dynamic ทำให้ Angular split code เป็น chunk แยกต่างหาก

  { path: 'google', loadChildren: () => import('./google/routes') },
  // เมื่อ URL ขึ้นต้นด้วย /google ให้โหลด routes จาก google module แบบ lazy เช่นกัน
];
