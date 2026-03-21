// ไฟล์นี้รวม utility functions สำหรับ Google module
// ทั้ง form helper, dialog, และ navigation helper

import { inject } from '@angular/core';
// inject function สำหรับ dependency injection

import { ActivatedRoute, Router } from '@angular/router';
// Router: navigate programmatically
// ActivatedRoute: ข้อมูล route ปัจจุบัน

// =============================================================
// Object Property Cleaner
// =============================================================

export function purnEmptyProperties<T extends object>(
  data: T,
): {
  [K in keyof T]?: NonNullable<T[K]>;
} {
  // ลบ property ที่มีค่าว่าง (null, undefined, "", 0, false) ออกจาก object
  // ใช้ก่อน set query params เพื่อ URL ไม่มี ?q=&page= เมื่อค่าว่าง

  return Object.fromEntries(Object.entries(data).filter(([, value]) => !!value)) as {
    [K in keyof T]?: NonNullable<T[K]>;
  };
  // Object.entries(): แปลง object → [key, value][] pairs
  // .filter(([, value]) => !!value): กรอง entry ที่ value เป็น falsy
  // Object.fromEntries(): แปลงกลับเป็น object
}

// =============================================================
// Form Dirty Confirmation
// =============================================================

export function formDirtyComfirmation(): boolean {
  // แสดง browser confirm dialog เมื่อ user พยายาม leave page ที่มีข้อมูลที่ยังไม่ save
  // return true = อนุญาตให้ leave, false = ยกเลิก

  return confirm(
    `Do you really want to leave?
Your changes will be discarded.`,
    // ข้อความ confirm 2 บรรทัด
  );
}

// =============================================================
// Navigation Back Helper
// =============================================================

declare const navigation:
  | {
      // Navigation API (browser modern API)
      readonly canGoBack: boolean;   // มี history ให้กลับได้หรือไม่
      readonly canGoForward: boolean; // มี history ให้ไปข้างหน้าได้หรือไม่
      back(): Promise<unknown>;      // กลับหน้าก่อน
      forward(): Promise<unknown>;   // ไปหน้าถัดไป
    }
  | undefined;
// Navigation API อาจไม่รองรับใน browser เก่า ดังนั้น type เป็น | undefined

export function createNavigateBack(defaultPaths?: readonly unknown[]): () => Promise<void> {
  // Factory function สร้าง navigateBack function
  // ใช้ใน EventInsertPage และ PeopleCreatePage สำหรับปุ่ม Cancel/Back
  // defaultPaths: paths สำรองถ้า browser ไม่รองรับ Navigation API

  const router = inject(Router);
  // inject Router ใน Angular injection context

  const route = inject(ActivatedRoute);
  // inject ActivatedRoute สำหรับ relative navigation

  if (typeof navigation !== 'undefined') {
    // ถ้า browser รองรับ Navigation API (Chrome 102+)
    return async () => {
      if (navigation.canGoBack) {
        return void (await navigation.back());
        // กลับหน้าก่อนหน้าถ้าเป็นไปได้
      } else {
        return void (await router.navigate(defaultPaths ?? ['..'], {
          // ถ้าไม่มี history (เปิดหน้าตรง URL) ให้ navigate ไปยัง defaultPaths
          // defaultPaths ?? ['..'] = ถ้าไม่กำหนด ให้ขึ้นไป parent route
          replaceUrl: true,
          relativeTo: route,
        }));
      }
    };
  } else {
    // fallback สำหรับ browser ที่ไม่รองรับ Navigation API
    return async () => {
      return void history.back();
      // ใช้ browser History API แบบเก่า
    };
  }
}
