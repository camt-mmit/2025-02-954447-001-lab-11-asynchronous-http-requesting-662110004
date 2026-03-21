// ไฟล์นี้ประกาศ TypeScript types สำหรับ Google People API - connections operations
// ใช้สำหรับ people.connections.list (ดึง contacts list) และ people.createContact
// อ้างอิง: https://developers.google.com/people/api/rest/v1/people.connections/list

import { Person, PersonFieldMask } from '../people';
// Person: interface ของ Google Contact
// PersonFieldMask: union type ของ field names ที่ request ได้

/**
 * Response from people.connections.list
 * @see https://developers.google.com/people/api/rest/v1/people.connections/list
 */
export interface ConnectionsListResponse {
  // response จาก API เมื่อโหลด contacts list

  /** The list of people that the requestor is connected to. */
  readonly connections?: readonly Person[];
  // array ของ contacts (optional เพราะ API return undefined ถ้า user ไม่มี contacts)
  // ใช้ ?. optional chaining เมื่อ access: response.connections?.map(...)

  /** A token which can be used to retrieve the next page. */
  readonly nextPageToken?: string;
  // token สำหรับโหลดหน้าต่อไป (pagination)
  // ถ้า undefined = นี่คือหน้าสุดท้าย

  /** A token that can be used to get changes since the last request. */
  readonly nextSyncToken?: string;
  // token สำหรับ incremental sync
  // ส่ง syncToken ในครั้งต่อไปเพื่อดึงเฉพาะ contacts ที่เปลี่ยนแปลง

  /** The total number of people in the list without pagination. */
  readonly totalPeople?: number;
  // จำนวน contacts ทั้งหมด (ไม่นับ pagination)

  /** The total number of items in the list. */
  readonly totalItems?: number;
  // จำนวน items ทั้งหมด (อาจต่างจาก totalPeople ถ้ามี deleted items)
}

/**
 * Options for people.connections.list
 * ใช้กับ PeopleService.connectionsResource()
 */
export interface ConnectionsListOptions {
  /**
   * Required. A field mask to restrict which fields on each person are returned.
   * Multiple fields can be specified as comma-separated values.
   */
  readonly personFields: readonly PersonFieldMask[];
  // บังคับระบุ: กำหนด fields ที่ต้องการ return เพื่อประหยัด bandwidth
  // ตัวอย่าง: ['names', 'emailAddresses', 'phoneNumbers', 'photos']

  /** Optional. The number of connections to include in the response. */
  readonly pageSize?: number;
  // จำนวน contacts ต่อ request (default 100, max 1000)

  /** Optional. A page token, received from a previous ListConnections call. */
  readonly pageToken?: string;
  // ส่งค่านี้เพื่อดึงหน้าต่อไป (มาจาก nextPageToken ของ response ก่อนหน้า)

  /** Optional. The order in which the connections should be sorted. */
  readonly sortOrder?:
    | 'FIRST_NAME_ASCENDING'   // เรียงตามชื่อ A-Z
    | 'LAST_NAME_ASCENDING'    // เรียงตามนามสกุล A-Z
    | 'UPDATED_ASCENDING'      // เรียงตามเวลา update เก่า→ใหม่
    | 'UPDATED_DESCENDING';    // เรียงตามเวลา update ใหม่→เก่า

  /** Optional. A mask of what source types to return. */
  readonly sources?: readonly string[];
  // กรอง contacts ตาม source type
  // ตัวอย่าง: ['READ_SOURCE_TYPE_CONTACT']
}

/**
 * Body for creating a new contact via people:createContact
 * ใช้ส่งข้อมูลเมื่อสร้าง contact ใหม่
 * @see https://developers.google.com/people/api/rest/v1/people/createContact
 */
export interface PersonCreateBody {
  readonly names?: readonly {
    // ชื่อของ contact (optional เพราะ contact อาจไม่มีชื่อได้)
    readonly givenName?: string;
    // ชื่อ (first name)
    readonly familyName?: string;
    // นามสกุล (last name)
  }[];
  // array เพราะ Google People API รองรับหลาย name entries
  // แต่โดยทั่วไปส่ง 1 entry

  readonly emailAddresses?: readonly {
    // email addresses ของ contact (optional)
    readonly type?: string;
    // ประเภท email เช่น "home", "work"
    readonly value: string;
    // email address (required ถ้าส่ง email entry นี้)
  }[];

  readonly phoneNumbers?: readonly {
    // phone numbers ของ contact (optional)
    readonly type?: string;
    // ประเภท phone เช่น "home", "mobile"
    readonly value: string;
    // เบอร์โทรศัพท์ (required ถ้าส่ง phone entry นี้)
  }[];
}

/** Options for the createContact service method */
export interface ContactCreateOptions {
  // options ที่ส่งให้ PeopleService.createContact()

  readonly body: PersonCreateBody;
  // ข้อมูล contact ที่ต้องการสร้าง (required)
  // API จะ return Person ที่สร้างแล้วพร้อม resourceName, metadata ฯลฯ
}
