// ไฟล์นี้กำหนด TypeScript interface สำหรับ data ที่ได้จาก Star Wars API (swapi.dev)
// ทุก interface เป็น readonly เพราะข้อมูลจาก API ไม่ควรถูกแก้ไขโดยตรง

// =============================================================
// Generic API Response Type
// =============================================================

export interface ResultsList<T> {
  // Generic interface สำหรับ response list จาก SWAPI
  // T คือ type ของ item แต่ละรายการ (Person, Film, Planet)

  readonly count: number;
  // จำนวน item ทั้งหมดในฐานข้อมูล (ไม่ใช่ในหน้านี้)

  readonly previous: string | null;
  // URL ของหน้าก่อนหน้า (null ถ้าอยู่หน้าแรก)

  readonly next: string | null;
  // URL ของหน้าถัดไป (null ถ้าอยู่หน้าสุดท้าย)

  readonly results: readonly T[];
  // array ของ items ในหน้านี้ readonly T[] = immutable array
}

// =============================================================
// Base Resource (ทุก resource มี fields เหล่านี้)
// =============================================================

export interface ResourceItem {
  readonly url: string;      // hypermedia URL ของ resource นี้ เช่น "https://swapi.dev/api/people/1/"
  readonly created: string;  // วันที่สร้าง ISO 8601 format เช่น "2014-12-09T13:50:51.644000Z"
  readonly edited: string;   // วันที่แก้ไขล่าสุด ISO 8601 format
}

// =============================================================
// Film Interface
// =============================================================

export interface Film extends ResourceItem {
  // Film extends ResourceItem ดังนั้นมี url, created, edited ด้วย

  readonly title: string;         // ชื่อหนัง เช่น "A New Hope"
  readonly episode_id: number;    // หมายเลข episode เช่น 4
  readonly opening_crawl: string; // ข้อความที่เลื่อนขึ้นตอนเริ่มหนัง
  readonly director: string;      // ชื่อผู้กำกับ เช่น "George Lucas"
  readonly producer: string;      // ชื่อผู้ผลิต (หลายคนคั่นด้วยจุลภาค)
  readonly release_date: string;  // วันที่ออกฉาย ISO 8601 date เช่น "1977-05-25"
  readonly species: readonly string[];    // URLs ของ species ที่ปรากฏในหนัง
  readonly starships: readonly string[];  // URLs ของยานอวกาศในหนัง
  readonly vehicles: readonly string[];   // URLs ของยานพาหนะในหนัง
  readonly characters: readonly string[]; // URLs ของ characters (people) ในหนัง
  readonly planets: readonly string[];    // URLs ของดาวเคราะห์ในหนัง
}

// =============================================================
// Person Interface
// =============================================================

export interface Person extends ResourceItem {
  // ข้อมูลบุคคลในจักรวาล Star Wars

  readonly name: string;        // ชื่อ เช่น "Luke Skywalker"
  readonly birth_year: string;  // ปีเกิด เช่น "19BBY" (Before Battle of Yavin)
  readonly eye_color: string;   // สีตา เช่น "blue", "unknown", "n/a"
  readonly gender: string;      // เพศ: "Male", "Female", "unknown", "n/a"
  readonly hair_color: string;  // สีผม เช่น "blond", "unknown"
  readonly height: string;      // ส่วนสูง (cm) เช่น "172"
  readonly mass: string;        // น้ำหนัก (kg) เช่น "77"
  readonly skin_color: string;  // สีผิว เช่น "fair"
  readonly homeworld: string | null; // URL ของดาวบ้านเกิด (null ถ้าไม่ทราบ)
  readonly films: readonly string[];      // URLs ของหนังที่ปรากฏ
  readonly species: readonly string[];    // URLs ของ species ที่เป็น
  readonly starships: readonly string[];  // URLs ของยานที่บังคับ
  readonly vehicles: readonly string[];   // URLs ของยานพาหนะที่ขี่
}

// =============================================================
// Planet Interface
// =============================================================

export interface Planet extends ResourceItem {
  // ข้อมูลดาวเคราะห์ในจักรวาล Star Wars

  readonly name: string;           // ชื่อดาว เช่น "Tatooine"
  readonly diameter: string;       // เส้นผ่าศูนย์กลาง (km)
  readonly rotation_period: string; // ชั่วโมงที่ใช้หมุนรอบตัวเอง 1 รอบ
  readonly orbital_period: string;  // วันที่ใช้โคจรรอบดาวฤกษ์ 1 รอบ
  readonly gravity: string;         // ความโน้มถ่วง (1 = เหมือนโลก)
  readonly population: string;      // ประชากรโดยเฉลี่ย
  readonly climate: string;         // สภาพอากาศ เช่น "arid", "temperate"
  readonly terrain: string;         // ภูมิประเทศ เช่น "desert", "grasslands"
  readonly surface_water: string;   // % พื้นผิวที่เป็นน้ำ
  readonly residents: readonly string[]; // URLs ของ residents (people) ที่อาศัยอยู่
  readonly films: readonly string[];     // URLs ของหนังที่ดาวนี้ปรากฏ
}
