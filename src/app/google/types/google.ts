// ไฟล์นี้ประกาศ base types สำหรับ Google API resources ทั้งหมด
// ทุก resource จาก Google API (Calendar, People, etc.) จะ extends GoogleResource

/**
 * The HTTP entity tag of the resource. Used for web cache validation.
 */
export type etag = string;
// etag (Entity Tag): string identifier ที่ Google API ส่งมาพร้อมกับทุก resource
// ใช้สำหรับ HTTP caching (If-None-Match header) และ optimistic locking
// เมื่อข้อมูลเปลี่ยน etag จะเปลี่ยนตาม
// ตัวอย่าง: "W/\"Cg4IBQ\""

export interface GoogleResource {
  // Base interface สำหรับทุก Google API resource
  // ทุก resource จาก Google Workspace APIs จะมี etag เสมอ

  /** The HTTP entity tag of the resource. Used for web cache validation. */
  readonly etag: etag;
  // readonly: ป้องกันการแก้ไข etag จาก client
  // etag เปลี่ยนโดย server เท่านั้นเมื่อข้อมูลถูก update
  // CalendarResource, Person ทั้งหมด extends GoogleResource จึงมี etag เสมอ
}
