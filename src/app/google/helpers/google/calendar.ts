// ไฟล์นี้รวบรวม helper functions และ model definitions สำหรับ Google Calendar API
// แบ่งเป็น 4 ส่วน:
// 1. extractNestedDate(): แปลง NestedDate union type → plain string
// 2. CalendarErrorObject + extractCalendarErrorObjects(): parse error จาก API
// 3. EventResourceInsertModel: form model สำหรับ insert event
// 4. toEventResourceInsertModel() / toEventResourceInsertBody(): แปลง model ↔ API body
// 5. eventResourceInsertSchema: form schema ที่กำหนด required fields และ disabled state

import { disabled, required, schema } from '@angular/forms/signals';
// disabled: กำหนด condition ที่จะ disable form ทั้งหมด
// required: mark field ว่า required (ต้องมีค่า)
// schema: สร้าง form schema ที่ระบุ rules ทั้งหมดสำหรับ form

import {
  EventResourceInsertBody,
  NestedDate,
  NestedDateOnly,
  NestedDateTime,
} from '../../types/google/calendar';
// EventResourceInsertBody: request body สำหรับ events.insert API
// NestedDate: union type ของ NestedDateTime | NestedDateOnly
// NestedDateOnly: { date: 'YYYY-MM-DD'; timeZone: string }
// NestedDateTime: { dateTime: 'YYYY-MM-DDTHH:MM:SSZ'; timeZone: string }

import { DeepPartial } from '../../types/utils';
// DeepPartial<T>: utility type ที่ทำให้ทุก property (recursive) เป็น optional
// ใช้เพราะ NestedDate อาจมีค่าแค่บาง field เวลา partial-match

export function extractNestedDate(dateOrDatetime: DeepPartial<NestedDate>): string {
  // แปลง NestedDate object → plain string ที่แทนวันที่หรือ datetime
  // รับ DeepPartial เพราะอาจมีค่าแค่บาง field ในขณะ form ยังไม่ครบ

  if (typeof (dateOrDatetime as NestedDateTime).dateTime !== 'undefined') {
    // ตรวจสอบว่า object มี .dateTime field หรือไม่
    // ถ้ามี = เป็น NestedDateTime (มีเวลาด้วย)
    return (dateOrDatetime as NestedDateTime).dateTime;
    // คืน dateTime string เช่น "2026-03-16T15:00:00.000Z"
  } else if (typeof (dateOrDatetime as NestedDateOnly).date !== 'undefined') {
    // ถ้าไม่มี .dateTime แต่มี .date = เป็น NestedDateOnly (All Day event)
    return (dateOrDatetime as NestedDateOnly).date;
    // คืน date string เช่น "2026-03-16"
  }

  return '';
  // fallback: ถ้าทั้ง dateTime และ date ไม่มี (partial object ที่ยังว่าง)
}

export interface CalendarErrorObject {
  // โครงสร้าง error ที่ normalize แล้วจาก Google Calendar API error response
  readonly domain: string;   // เช่น "calendar" หรือ "global"
  readonly message: string;  // ข้อความ error ที่อ่านได้
  readonly reason: string;   // รหัส error เช่น "required", "notFound"
}

function createCalendarErrorObject(error: Partial<CalendarErrorObject> = {}): CalendarErrorObject {
  // สร้าง CalendarErrorObject ที่มีค่า default สำหรับ field ที่ไม่มีค่า
  // เป็น factory function ที่รับ partial error แล้ว merge กับ defaults

  return {
    ...{
      domain: 'unknown',   // default domain ถ้า API ไม่ส่ง domain มา
      message: 'Unknown',  // default message ถ้าไม่มี error message
      reason: 'unknown',   // default reason ถ้าไม่มี error reason
    },
    ...error,
    // spread error ทับ defaults: ถ้า error มีค่าใด ใช้ค่านั้น; ถ้าไม่มีใช้ default
  };
}

export function extractCalendarErrorObjects(error: unknown): readonly CalendarErrorObject[] {
  // แปลง error ที่มีรูปแบบไม่แน่นอน → array ของ CalendarErrorObject ที่ consistent
  // Google Calendar API อาจส่ง error ได้หลายรูปแบบ:
  //   1. HttpErrorResponse กับ body ที่มี .error.errors[]
  //   2. HttpErrorResponse กับ body ที่มี .error.message
  //   3. Error object ที่มีแค่ .message
  //   4. String หรือ value อื่น

  const typedError = error as
    | {
        name?: string;
        message?: string;
        error?:
          | {
              error?: {
                code?: string;
                message?: string;
                errors?: Partial<CalendarErrorObject>[];
                // errors array ใน Google Calendar API error body
              };
            }
          | { message?: string }
          | string
          | null;
      }
    | null
    | undefined;
  // cast error เป็น type ที่กว้างที่สุดที่เป็นไปได้
  // ใช้ optional chaining (?.) เพื่อ safe access ต่อจากนี้

  if (typeof typedError?.error !== 'undefined' && typedError.error !== null) {
    // ตรวจสอบว่ามี .error property (HttpErrorResponse มี .error = response body)

    if (typeof typedError.error === 'object') {
      // .error เป็น object (ไม่ใช่ string)

      const calendarError = typedError.error as Extract<
        typeof typedError.error,
        { error?: unknown }
      >;
      // cast เป็น type ที่มี .error ซ้อนอยู่ข้างใน (Google API error structure)

      if (Array.isArray(calendarError.error?.errors) && calendarError.error.errors.length > 0) {
        // Google Calendar API error response มีรูปแบบ:
        // { error: { code: 400, message: "...", errors: [{ domain, reason, message }] } }
        return calendarError.error.errors.map(createCalendarErrorObject);
        // แปลงแต่ละ error ใน errors array เป็น CalendarErrorObject (เติม defaults)
      }

      if (typeof calendarError.error?.message === 'string') {
        // ถ้ามี error.message แต่ไม่มี errors array
        return [createCalendarErrorObject({ message: calendarError.error.message })];
        // สร้าง array ที่มี 1 error object จาก message
      }

      const messageError = typedError.error as Extract<
        typeof typedError.error,
        { message?: unknown }
      >;
      // cast เป็น type ที่มี .message (non-nested error)

      if (typeof messageError.message === 'string') {
        // ถ้า error body มีแค่ .message (ไม่มี nested .error)
        return [createCalendarErrorObject({ message: messageError.message })];
      }

      return [createCalendarErrorObject({ message: JSON.stringify(typedError.error) })];
      // fallback: serialize error object เป็น string เพื่อ debug
    }

    return [createCalendarErrorObject({ message: `${typedError.error}` })];
    // .error เป็น string: แปลงเป็น string โดยตรง
  }

  if (typeof typedError?.message === 'string') {
    // error เป็น Error object ที่มี .message (ไม่มี .error property)
    return [
      createCalendarErrorObject({
        message: typedError.message,
        ...(typeof typedError.name === 'string' ? { reason: typedError.name } : {}),
        // ถ้า error มี .name (เช่น "TypeError", "NetworkError") ใช้เป็น reason
      }),
    ];
  }

  return [createCalendarErrorObject({ message: `${error}` })];
  // ultimate fallback: แปลง error เป็น string ไม่ว่าจะเป็นอะไร
}

export interface EventResourceInsertModel extends Omit<EventResourceInsertBody, 'start' | 'end'> {
  // Form model สำหรับ insert event — เป็น flat structure ที่เหมาะกับ form inputs
  // extends Omit<EventResourceInsertBody, 'start' | 'end'>:
  //   รับทุก property จาก EventResourceInsertBody ยกเว้น start และ end
  //   เพราะ form จัดการ start/end แบบ flat (allDay + startDateTime + endDateTime)
  //   แทนที่จะเป็น nested NestedDate object

  readonly summary: string;
  // ชื่อ event — required field

  readonly description: string;
  // รายละเอียด event — required field

  readonly allDay: boolean;
  // toggle: true = All Day event (date only), false = specific time event (datetime)
  // เมื่อ allDay เปลี่ยน → template switch ระหว่าง type="date" และ type="datetime-local"

  readonly startDateTime: string;
  // เวลาเริ่มต้น event เป็น plain string:
  //   allDay = true  → "YYYY-MM-DD" (date string)
  //   allDay = false → "YYYY-MM-DDTHH:MM" (datetime-local string)

  readonly endDateTime: string;
  // เวลาสิ้นสุด event รูปแบบเดียวกับ startDateTime
}

export function toEventResourceInsertModel(
  data?: EventResourceInsertBody,
): EventResourceInsertModel {
  // แปลง EventResourceInsertBody (API format) → EventResourceInsertModel (form format)
  // ใช้เมื่อ initialize form (เช่น load existing data มา pre-fill)
  // ถ้าไม่ส่ง data → สร้าง model ว่างๆ เป็น default form state

  const allDay =
    typeof (data?.start as DeepPartial<NestedDateOnly> | undefined)?.date !== 'undefined';
  // ตรวจสอบว่า start เป็น NestedDateOnly (มี .date) = All Day event
  // ถ้า data ไม่มี หรือ start ไม่มี .date → allDay = false

  return {
    summary: data?.summary ?? '',
    // ถ้ามี data.summary ใช้ค่านั้น ถ้าไม่มีใช้ empty string

    description: data?.description ?? '',
    // ถ้ามี data.description ใช้ค่านั้น ถ้าไม่มีใช้ empty string

    allDay,
    // ค่าจาก calculation ด้านบน

    startDateTime: data?.start ? extractNestedDate(data.start) : '',
    // แปลง data.start (NestedDate) → plain string ถ้ามี data; ไม่มีใช้ ''

    endDateTime: data?.start ? extractNestedDate(data.start) : '',
    // หมายเหตุ: ใช้ data.start แทน data.end — ดูเหมือนจะเป็น bug เล็กน้อยในโค้ดต้นฉบับ
    // (น่าจะเป็น data.end ? extractNestedDate(data.end) : '')
  };
}

export function toEventResourceInsertBody(
  model: EventResourceInsertModel,
): EventResourceInsertBody {
  // แปลง EventResourceInsertModel (form format) → EventResourceInsertBody (API format)
  // ใช้ก่อน call API เพื่อส่ง request body ที่ถูกต้อง

  const { allDay, startDateTime, endDateTime, ...rest } = model;
  // destructure: แยก allDay, startDateTime, endDateTime ออกจาก model
  // ...rest: รับ properties อื่นที่เหลือ (summary, description, ฯลฯ)

  return {
    ...rest,
    // spread ค่าที่เหลือ (summary, description, ฯลฯ) ลงใน body

    start: allDay ? { date: startDateTime } : { dateTime: new Date(startDateTime).toISOString() },
    // แปลง startDateTime string → NestedDate format:
    //   allDay = true  → { date: 'YYYY-MM-DD' }           (NestedDateOnly)
    //   allDay = false → { dateTime: 'YYYY-MM-DDTHH:MM:SSZ' } (NestedDateTime ISO format)
    //   new Date(startDateTime).toISOString(): แปลง local datetime-local input → ISO 8601 UTC

    end: allDay ? { date: endDateTime } : { dateTime: new Date(endDateTime).toISOString() },
    // แปลง endDateTime string → NestedDate format เช่นเดียวกับ start
  };
}

export const eventResourceInsertSchema = schema<EventResourceInsertModel>((path) => {
  // schema() จาก @angular/forms/signals: สร้าง form schema
  // กำหนด rules ที่ apply กับ form state ทั้งหมด
  // path: ตัวแทนของ path ไปยัง fields ต่างๆ ใน EventResourceInsertModel

  disabled(path, ({ state }) => state.submitting());
  // กำหนด disabled condition สำหรับ form ทั้งหมด
  // ({ state }) → form state object (มี .submitting())
  // state.submitting(): return true ขณะกำลัง submit → disable form ทั้งหมด
  // ป้องกัน double submit และให้ผู้ใช้รู้ว่า form กำลัง process

  required(path.summary);
  // mark summary field เป็น required
  // ถ้าผู้ใช้ไม่กรอก summary → form validation ไม่ผ่าน

  required(path.description);
  // mark description field เป็น required

  required(path.startDateTime);
  // mark startDateTime field เป็น required
  // ต้องมีทั้ง start และ end เพื่อสร้าง event ที่ valid

  required(path.endDateTime);
  // mark endDateTime field เป็น required
});
// ผลลัพธ์: const eventResourceInsertSchema ใช้ใน event-insert-page.ts:
//   const fieldTree = form(signal(toEventResourceInsertModel()), eventResourceInsertSchema)
