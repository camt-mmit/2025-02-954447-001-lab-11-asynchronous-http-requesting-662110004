// ไฟล์นี้ประกาศ TypeScript utility types สำหรับใช้ทั่วทั้ง project
// DeepPartial เป็น recursive type ที่ทำให้ทุก property ของ object เป็น optional

export type DeepPartial<T> = T extends (...args: unknown[]) => unknown
  // กรณี T เป็น function: คืน T ตามเดิม (ไม่ทำ partial กับ function)
  // เพราะ function parameters ไม่ควร partial

  ? T
  // return T ถ้า T เป็น function

  : T extends (infer U)[]
  // กรณี T เป็น mutable array (U[]): ทำ DeepPartial แต่ละ element
    ? DeepPartial<U>[]
    // คืน array ของ DeepPartial<U>

    : T extends readonly (infer U)[]
    // กรณี T เป็น readonly array (readonly U[]): ทำ DeepPartial แต่ละ element
      ? readonly DeepPartial<U>[]
      // คืน readonly array ของ DeepPartial<U>

      : T extends object
      // กรณี T เป็น object (ไม่ใช่ primitive): ทำ DeepPartial ทุก key
        ? { [K in keyof T]?: DeepPartial<T[K]> }
        // map แต่ละ key K ใน T เป็น optional (?:)
        // และทำ DeepPartial recursive กับ value T[K] ด้วย
        // ผลลัพธ์: ทุก property และ nested property เป็น optional

        : T;
        // กรณี T เป็น primitive (string, number, boolean, etc.): คืน T ตามเดิม
        // primitive ไม่มี property ให้ทำ partial

// ตัวอย่างการใช้งาน:
// interface User { name: string; address: { city: string; zip: string } }
// DeepPartial<User> = { name?: string; address?: { city?: string; zip?: string } }
//
// ใช้ใน EventResourceInsertBody ซึ่ง extends DeepPartial<EventResource>
// เพื่อให้สร้าง insert body โดยระบุเฉพาะ fields ที่จำเป็นเท่านั้น
