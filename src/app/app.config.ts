// ไฟล์นี้กำหนด configuration ระดับแอปพลิเคชัน (Application-level providers)
// ทุก service ที่ลงทะเบียนที่นี่จะใช้ได้ทั่วทั้งแอป

import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
// ApplicationConfig คือ type สำหรับ config object ของ standalone Angular app
// provideBrowserGlobalErrorListeners คือ provider ที่ช่วย catch uncaught errors บน browser

import { provideRouter, withComponentInputBinding } from '@angular/router';
// provideRouter ลงทะเบียน Angular Router ให้แอปใช้ routing ได้
// withComponentInputBinding เปิดให้ query params และ route params ถูกผูกเป็น @Input() ของ component อัตโนมัติ

import { provideHttpClient, withFetch } from '@angular/common/http';
// provideHttpClient ลงทะเบียน HttpClient ให้ inject ได้ทั่วแอป
// withFetch เปลี่ยน backend ของ HttpClient จาก XMLHttpRequest เป็น Fetch API (ทันสมัยกว่า รองรับ streaming)

import { routes } from './app.routes';
// นำเข้า route definitions ทั้งหมดของแอป

export const appConfig: ApplicationConfig = {
  // export config object เพื่อให้ main.ts นำไปใช้ใน bootstrapApplication()
  providers: [
    // รายการ providers ทั้งหมดที่ต้องการในระดับ root

    provideBrowserGlobalErrorListeners(),
    // จับ unhandled errors และ unhandled promise rejections บน browser ป้องกัน app crash โดยไม่มี log

    provideHttpClient(withFetch()),
    // เปิดใช้ HttpClient พร้อม Fetch API backend
    // ทำให้ httpResource() และ HttpClient ทำงานได้

    provideRouter(routes, withComponentInputBinding()),
    // เปิดใช้ Router พร้อม routes ที่กำหนดไว้
    // withComponentInputBinding() ทำให้ :id หรือ ?search= ถูก bind เป็น input() ของ component อัตโนมัติ
  ],
};
