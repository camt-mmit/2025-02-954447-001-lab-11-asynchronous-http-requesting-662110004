// ไฟล์นี้คือ entry point หลักของ Angular application
// Angular CLI จะเริ่มต้น compile และ run จากไฟล์นี้

import { bootstrapApplication } from '@angular/platform-browser';
// bootstrapApplication คือฟังก์ชัน Angular ที่ใช้เริ่มต้นแอปแบบ standalone (ไม่ต้องใช้ NgModule)
// import จาก platform-browser เพราะรันบน browser (ต่างจาก platform-server ที่ใช้สำหรับ SSR)

import { appConfig } from './app/app.config';
// นำเข้า configuration ของแอป (providers, router, http client ฯลฯ)

import { App } from './app/app';
// นำเข้า Root Component ที่เป็นจุดเริ่มต้นของ component tree ทั้งหมด

bootstrapApplication(App, appConfig)
  // เริ่มต้น Angular application โดยใช้ App เป็น root component
  // และ appConfig เป็น configuration (providers ต่างๆ)
  .catch((err) => console.error(err));
  // ถ้า bootstrap ล้มเหลว (เช่น config ผิด) จะพิมพ์ error ลง console
