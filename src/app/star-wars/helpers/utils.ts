// ไฟล์นี้รวม utility functions ทั่วไปที่ใช้ใน Star Wars module

// =============================================================
// Array Helper
// =============================================================

export function asReadonly<T>(data: T[]): readonly T[] {
  // แปลง mutable array เป็น readonly array
  // ใช้เพื่อส่ง data เป็น input ให้ component แบบ type-safe (ป้องกันการแก้ไขจากภายนอก)
  return data;
  // TypeScript cast เท่านั้น ไม่มี runtime overhead
}

// =============================================================
// URL ID Extractor
// =============================================================

export function extractId(url: string) {
  // ดึง ID จาก SWAPI URL เช่น "https://swapi.dev/api/people/1/" → "1"
  // SWAPI ส่ง URL เต็มมาทุกอย่าง ต้องดึง ID ออกมาเพื่อใช้ใน routerLink

  return (
    new URL(url).pathname
    // แปลง string เป็น URL object แล้วเอาแค่ pathname = "/api/people/1/"

      .split('/')
    // แยกตาม "/" = ["", "api", "people", "1", ""]

      .reverse()
    // กลับลำดับ = ["", "1", "people", "api", ""]

      .find((path) => path !== '') ?? null
    // หาตัวแรกที่ไม่ใช่ "" = "1"
    // ?? null ถ้าหาไม่เจอ (กรณีผิดปกติ) ให้ return null
  );
}

// =============================================================
// Object Property Cleaner
// =============================================================

export function purnEmptyProperties<T extends Record<string, unknown>>(
  data: T,
  // รับ object ที่มี key เป็น string และ value เป็น unknown

): Partial<{
  [K in keyof T]: NonNullable<T[K]>;
  // return type เป็น Partial object ที่ทุก property ไม่เป็น null/undefined
}> {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => !!value)) as Partial<{
    [K in keyof T]: NonNullable<T[K]>;
  }>;
  // Object.entries(data) แปลง object เป็น array ของ [key, value] pairs
  // .filter(([, value]) => !!value) กรอง entry ที่ value เป็น falsy ออก (null, undefined, "", 0, false)
  // Object.fromEntries() แปลง array กลับเป็น object
  //
  // ใช้สำหรับ: ก่อนส่ง query params ให้ router navigate
  // เพื่อไม่ให้ URL มี ?search=&page= เมื่อค่าว่าง
}
