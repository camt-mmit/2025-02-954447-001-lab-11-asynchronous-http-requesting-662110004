// ไฟล์นี้ประกาศ TypeScript types ทั้งหมดสำหรับ Google Calendar API
// อ้างอิงจาก: https://developers.google.com/calendar/api/v3/reference/events

import { GoogleResource } from '../google';
// base interface ที่มี etag property

import { DeepPartial } from '../utils';
// utility type สำหรับทำ properties ทุกตัวเป็น optional (recursive)

/**
 * The date, in the format "yyyy-mm-dd", as defined by RFC 3339.
 */
export type date = string;
// type alias สำหรับ date string format "YYYY-MM-DD"
// ตัวอย่าง: "2026-03-16"
// ใช้กับ All Day events ที่ไม่มี timezone/time component

/**
 * The time, as a combined date-time value (formatted according to RFC 3339).
 * A time zone offset is required unless a time zone is explicitly specified in timeZone.
 */
export type datetime = string;
// type alias สำหรับ datetime string format ISO 8601 (RFC 3339)
// ตัวอย่าง: "2026-03-16T15:00:00Z" หรือ "2026-03-16T15:00:00+07:00"
// ใช้กับ timed events ที่มี specific time

export interface NestedDateTime {
  /** The time, as a combined date-time value (formatted according to RFC 3339). */
  readonly dateTime: datetime;
  // วันที่และเวลา ISO 8601 (required สำหรับ timed events)
  // ตัวอย่าง: "2026-03-16T15:00:00.000Z"

  /** The time zone in which the time is specified. (e.g. "Europe/Zurich"). */
  readonly timeZone: string;
  // timezone string ตาม IANA timezone database
  // ตัวอย่าง: "Asia/Bangkok", "America/New_York", "UTC"
  // optional ถ้า dateTime มี timezone offset (+07:00) อยู่แล้ว
}

export interface NestedDateOnly {
  /** The date, in the format "yyyy-mm-dd", as defined by RFC 3339. */
  readonly date: date;
  // วันที่เท่านั้น "YYYY-MM-DD" (สำหรับ All Day events)

  /** The time zone in which the time is specified. */
  readonly timeZone: string;
  // timezone สำหรับ All Day event
}

/**
 * The time the event starts or ends.
 * Union type: NestedDateTime (timed) หรือ NestedDateOnly (all-day)
 */
export type NestedDate = NestedDateTime | NestedDateOnly;
// Union type — Google Calendar API ใช้ object format เดิมแต่ต่างกันที่ field:
//   timed event:   { dateTime: '2026-03-16T15:00:00Z', timeZone: 'UTC' }
//   all-day event: { date: '2026-03-16', timeZone: 'Asia/Bangkok' }

/**
 * Specific type of the event.
 */
export type EventType =
  | 'birthday'       // วันเกิดจาก Google Contacts
  | 'default'        // event ปกติที่ผู้ใช้สร้าง
  | 'focusTime'      // Focus Time event (Google Calendar feature)
  | 'fromGmail'      // event ที่สร้างจาก Gmail (เช่น flight confirmation)
  | 'outOfOffice'    // Out of Office event
  | 'workingLocation'; // Working Location event

export interface CalendarResource<K extends string> extends GoogleResource {
  // Base interface สำหรับทุก Google Calendar resource
  // extends GoogleResource: มี etag property
  // K: string literal type ของ resource kind (เช่น 'event', 'events')

  /** Type of the resource. */
  readonly kind: `cllendar#${K}`;
  // resource kind format: "cllendar#event" หรือ "cllendar#events"
  // หมายเหตุ: "cllendar" ใน API response (typo จาก Google ที่ API ใช้มานาน)
}

// -------------------- EventResource --------------------

/**
 * Representation of an event resource.
 * ข้อมูล event เดียวจาก Google Calendar API
 */
export interface EventResource extends CalendarResource<'event'> {
  /** Opaque identifier of the event. */
  readonly id: string;
  // unique ID ของ event เช่น "7m8k2abc123"

  /** Status of the event. Optional. Possible values are "confirmed", "tentative", "cancelled". */
  readonly status: 'confirmed' | 'tentative' | 'cancelled';
  // สถานะ event:
  //   confirmed: event ยืนยันแล้ว
  //   tentative: ยังไม่แน่ใจ
  //   cancelled: ยกเลิกแล้ว

  /** An absolute link to this event in the Google Calendar Web UI. Read-only. */
  readonly htmlLink: string;
  // URL ของ event ใน Google Calendar web app
  // เปิดได้ด้วย window.open(event.htmlLink)

  /** Creation time of the event (as a RFC3339 timestamp). Read-only. */
  readonly created: datetime;
  // เวลาสร้าง event (server-side, read-only)

  /** Last modification time of the event (as a RFC3339 timestamp). Read-only. */
  readonly updated: datetime;
  // เวลา update ล่าสุด (server-side, read-only)

  /** Title of the event. */
  readonly summary: string;
  // ชื่อ/หัวข้อ event (แสดงบน Calendar)

  /** Description of the event. Can contain HTML. Optional. */
  readonly description: string;
  // รายละเอียด event (อาจมี HTML tags)

  /** Geographic location of the event as free-form text. Optional. */
  readonly location: string;
  // ที่อยู่/สถานที่จัด event (free text)

  /** The color of the event. This is an ID referring to an entry in the event section of the colors resource. */
  readonly colorId: string;
  // ID สีของ event ("1"–"11", mapping กับ สีต่างๆ ใน Google Calendar)

  /** The creator of the event. */
  readonly creator: {
    /** The creator's Profile ID, if available. */
    readonly id: string;
    /** The creator's email address, if available. */
    readonly email: string;
    /** The creator's name, if available. */
    readonly displayName: string;
    /** Whether the creator corresponds to the calendar on which this copy of the event appears. */
    readonly self: boolean;
    // self: true ถ้า creator คือ user ที่ขอข้อมูลนี้
  };

  /** The organizer of the event. */
  readonly organizer: {
    /** The organizer's Profile ID, if available. */
    readonly id: string;
    /** The organizer's email address, if available. */
    readonly email: string;
    /** The organizer's name, if available. */
    readonly displayName: string;
    /** Whether the organizer corresponds to the calendar on which this copy of the event appears. */
    readonly self: boolean;
  };

  /** The (inclusive) start time of the event. */
  readonly start: NestedDate;
  // เวลาเริ่มต้น (inclusive = รวม start time ด้วย)

  /** The (exclusive) end time of the event. */
  readonly end: NestedDate;
  // เวลาสิ้นสุด (exclusive = ไม่รวม end time)

  /** Whether the end time is actually unspecified. */
  readonly endTimeUnspecified: boolean;
  // true ถ้าไม่ได้กำหนด end time (บาง event ไม่มี end)

  /** List of RRULE, EXRULE, RDATE and EXDATE lines for a recurring event. */
  readonly recurrence: readonly string[];
  // recurrence rules ตาม RFC 5545 iCalendar format
  // ตัวอย่าง: ["RRULE:FREQ=WEEKLY;BYDAY=MO"] = ทุกวันจันทร์

  /** For an instance of a recurring event, this is the id of the recurring event to which this instance belongs. */
  readonly recurringEventId: string;
  // ID ของ recurring event parent (สำหรับ event instance ที่เป็นส่วนหนึ่งของ recurring event)

  /** For an instance of a recurring event, this is the time at which this instance would start according to the recurrence data. */
  readonly originalStartTime: {
    /** The date, in the format "yyyy-mm-dd", as defined by RFC 3339. */
    readonly date: date;
    /** The time, as a combined date-time value (formatted according to RFC 3339). */
    readonly dateTime: datetime;
    /** The time zone in which the time is specified. */
    readonly timeZone: string;
  };
  // เวลาเริ่มต้น original ของ recurring event instance (ก่อน reschedule)

  /** Whether the event blocks time on the calendar. */
  readonly transparency: 'opaque' | 'transparent';
  // opaque: event บล็อก calendar time (busy)
  // transparent: event ไม่บล็อก time (free)

  /** Visibility of the event. */
  readonly visibility: 'default' | 'public' | 'private' | 'confidential';
  // การมองเห็น event:
  //   default: ใช้ calendar default
  //   public: ทุกคนเห็น
  //   private: เฉพาะ attendees
  //   confidential: ชื่อ event ซ่อน

  /** Event unique identifier as defined in RFC 5545. It is used to uniquely identify events across calendaring systems. */
  readonly iCalUID: string;
  // UID ที่ unique ข้ามระบบ calendar (ตาม RFC 5545 iCalendar standard)

  /** Sequence number as per iCalendar. */
  readonly equence: number;
  // sequence number ใช้สำหรับ tracking versions ของ event (เพิ่มทุก update)
  // หมายเหตุ: field name คือ "equence" (typo ของ "sequence" ใน API จริง)

  /** The attendees of the event. */
  readonly attendees: readonly {
    /** The attendee's Profile ID, if available. */
    readonly id: string;
    /** The attendee's email address, if available. This field must be present when adding an attendee. */
    readonly email: string;
    /** The attendee's name, if available. */
    readonly displayName: string;
    /** Whether this is the organizer of the event. Read-only. */
    readonly organizer: boolean;
    /** Whether this entry represents the calendar on which this copy of the event appears. Read-only. */
    readonly self: boolean;
    /** Whether the attendee is a resource. Can only be set during writing. */
    readonly resource: boolean;
    // resource: true ถ้าเป็น resource เช่น ห้องประชุม (ไม่ใช่คน)
    /** Whether this is an optional attendee. */
    readonly optional: boolean;
    /** The attendee's response status. */
    readonly responseStatus: 'needsAction' | 'declined' | 'tentative' | 'accepted';
    // การตอบรับ invitation:
    //   needsAction: ยังไม่ตอบ
    //   declined: ปฏิเสธ
    //   tentative: ไม่แน่ใจ
    //   accepted: ยืนยัน
    /** The attendee's response comment. */
    readonly comment: string;
    /** Number of additional guests the attendee receives. */
    readonly additionalGuests: number;
  }[];

  /** Whether attendees may have been omitted from the response. */
  readonly attendeesOmitted: boolean;
  // true ถ้า attendees list ถูก truncate (เมื่อมี attendees มากเกิน maxAttendees)

  /** Extended properties of the event. */
  readonly extendedProperties: {
    /** Properties that are private to the copy of the event that appears on this calendar. */
    readonly private: Readonly<Record<string, string>>;
    // custom properties เห็นเฉพาะใน calendar นี้

    /** Properties that are shared between all copies of the event on other attendees' calendars. */
    readonly shared: Readonly<Record<string, string>>;
    // custom properties ที่ share กับทุก attendee calendars
  };

  /** An absolute link to the Google Hangout associated with this event. Read-only. */
  readonly hangoutLink: string;
  // URL ของ Google Meet/Hangout ที่เชื่อมกับ event

  /** Information about the conference for this event. */
  readonly conferenceData: {
    /** A request to generate a new conference and attach it to this event. */
    readonly createRequest: {
      /** The ID generated by the client which uniquely identifies the conference create request. */
      readonly requestId: string;
      /** The conference solution, such as Hangouts or Google Meet. */
      readonly conferenceSolutionKey: {
        /** The type of conference solution. */
        readonly type: 'eventHangout' | 'eventNamedHangout' | 'hangoutsMeet' | 'addOn';
      };
      /** The status of the conference create request. */
      readonly status: {
        /** The current status of the conference create request. */
        readonly statusCode: 'pending' | 'success' | 'failure';
      };
    };
    /** Information about individual conference entry points, such as URLs or phone numbers. */
    readonly entryPoints: readonly {
      /** The type of the conference entry point. */
      readonly entryPointType: 'video' | 'phone' | 'sip' | 'more';
      /** The ID to access the conference. */
      readonly uri: string;
      /** The label for the entry point. */
      readonly label: string;
      /** The PIN code to access the conference. */
      readonly pin: string;
      /** The access code to access the conference. */
      readonly accessCode: string;
      /** The meeting code to access the conference. */
      readonly meetingCode: string;
      /** The passcode to access the conference. */
      readonly passcode: string;
      /** The password to access the conference. */
      readonly password: string;
    }[];
    /** The conference solution that was applied. */
    readonly conferenceSolution: {
      /** The key which uniquely identifies the conference solution. */
      readonly key: {
        /** The type of conference solution. */
        readonly type: string;
      };
      /** The user-visible name of the conference solution. */
      readonly name: string;
      /** The user-visible icon for the conference solution. */
      readonly iconUri: string;
    };
    /** The ID of the conference. */
    readonly conferenceId: string;
    /** The signature of the conference data. */
    readonly signature: string;
    /** Additional notes for the conference. */
    readonly notes: string;
  };

  /** A gadget that extends this event. */
  readonly gadget: {
    // gadget (deprecated): extension ใน Google Calendar UI
    /** The gadget's URL. */
    readonly link: string;
    /** The gadget's icon URL. */
    readonly iconLink: string;
    /** The gadget's width in pixels. */
    readonly width: number;
    /** The gadget's height in pixels. */
    readonly height: number;
    /** Preferences for the gadget. */
    readonly preferences: Readonly<Record<string, string>>;
  };

  /** Whether anyone can invite themselves to the event (deprecated). */
  readonly anyoneCanAddSelf: boolean;
  // deprecated: เคยให้ใครก็ได้เพิ่มตัวเองเข้า event

  /** Whether attendees other than the organizer can invite others to the event. */
  readonly guestsCanInviteOthers: boolean;
  // true: attendees สามารถ invite คนอื่นได้

  /** Whether attendees other than the organizer can modify the event. */
  readonly guestsCanModify: boolean;
  // true: attendees สามารถแก้ไข event ได้

  /** Whether attendees other than the organizer can see who the other attendees are. */
  readonly guestsCanSeeOtherGuests: boolean;
  // true: attendees เห็น guest list ของ event ได้

  /** Whether this is a private copy of the event. */
  readonly privateCopy: boolean;
  // true ถ้า event นี้เป็น private copy (ดัดแปลงจาก shared event)

  /** Whether the event is locked. */
  readonly locked: boolean;
  // true ถ้า event ถูก lock (ไม่สามารถแก้ไขบาง field ได้)

  /** Information about the event's reminders for the authenticated user. */
  readonly reminders: {
    /** Whether the default reminders of the calendar apply to the event. */
    readonly useDefault: boolean;
    // true: ใช้ default reminders ของ calendar นี้

    /** If useDefault is false, the list of overrides (up to 5) for this event. */
    readonly overrides: readonly {
      /** The method used by this reminder. */
      readonly method: 'email' | 'popup';
      // email: ส่ง email reminder | popup: แจ้งเตือน popup ใน Google Calendar

      /** Number of minutes before the start of the event. */
      readonly minutes: number;
      // จำนวนนาทีก่อน event เริ่ม เช่น 10 = แจ้งเตือน 10 นาทีก่อน
    }[];
  };

  /** Source from which the event was created. */
  readonly source: {
    /** URL of the source. */
    readonly url: string;
    /** Title of the source. */
    readonly title: string;
    // source: ข้อมูลแหล่งที่มาของ event (เช่น เว็บไซต์)
  };

  /** Properties for a working location event. */
  readonly workingLocationProperties: {
    /** Type of working location. */
    readonly type: 'homeOffice' | 'officeLocation' | 'customLocation';
    /** If type is homeOffice, this field is present. */
    readonly homeOffice: unknown;
    /** If type is customLocation, this field contains information about the location. */
    readonly customLocation: {
      /** The user-visible label for the custom location. */
      readonly label: string;
    };
    /** If type is officeLocation, this field contains information about the office. */
    readonly officeLocation: {
      /** ID of the building. */
      readonly buildingId: string;
      /** ID of the floor. */
      readonly floorId: string;
      /** ID of the floor section. */
      readonly floorSectionId: string;
      /** ID of the desk. */
      readonly deskId: string;
      /** The user-visible label for the office location. */
      readonly label: string;
    };
  };
  // workingLocationProperties: ข้อมูลสถานที่ทำงาน (Working Location feature)

  /** Properties for an out of office event. */
  readonly outOfOfficeProperties: {
    /** Whether to decline new or existing invitations. */
    readonly autoDeclineMode: string;
    // 'declineNone', 'declineAllConflictingInvitations', 'declineOnlyNewConflictingInvitations'

    /** Response message for invitations that are declined. */
    readonly declineMessage: string;
    // ข้อความที่ส่งไปเมื่อ decline invitation อัตโนมัติ
  };

  /** Properties for a focus time event. */
  readonly focusTimeProperties: {
    /** Whether to decline new or existing invitations. */
    readonly autoDeclineMode: string;
    /** Response message for invitations that are declined. */
    readonly declineMessage: string;
    /** Status for chat/instant messaging during focus time. */
    readonly chatStatus: string;
    // 'available' | 'doNotDisturb': สถานะ Chat ระหว่าง Focus Time
  };

  /** File attachments for the event. */
  readonly attachments: readonly {
    /** URL to the file. */
    readonly fileUrl: string;
    /** Title of the attachment. */
    readonly title: string;
    /** Internet Media Type (MIME type) of the file. */
    readonly mimeType: string;
    /** URL link to an icon which represents the file type. */
    readonly iconLink: string;
    /** ID of the file. */
    readonly fileId: string;
    // fileId: Google Drive file ID
  }[];

  /** Properties for a birthday event. */
  readonly birthdayProperties: {
    /** Resource name of the contact this birthday event is associated with. */
    readonly contact: string;
    // resource name ของ contact เช่น "people/c12345"

    /** Type of the birthday event. */
    readonly type: 'anniversary' | 'birthday' | 'custom' | 'other' | 'self';

    /** Custom type name, if type is "custom". */
    readonly customTypeName: string;
  };

  /** Specific type of the event. */
  readonly eventType: EventType;
  // ประเภทเฉพาะของ event (default, birthday, focusTime, ฯลฯ)
}

// -------------------- Insert/Update Types --------------------

/**
 * Required nested date object for events.insert.
 * All Day event (date-only) — date field required
 */
export interface NestedDateOnlyRequired extends DeepPartial<NestedDateOnly> {
  /** The date, in the format "yyyy-mm-dd", as defined by RFC 3339. */
  readonly date: NestedDateOnly['date'];
  // date เป็น required แม้ว่า extends DeepPartial (ที่จะทำ optional)
  // Omit ไม่ได้ เพราะ insert ต้องการ date เสมอ
}

/**
 * Required nested date-time object for events.insert.
 * Timed event — dateTime field required
 */
export interface NestedDateTimeRequired extends DeepPartial<NestedDateTime> {
  /** The time, as a combined date-time value (formatted according to RFC 3339). */
  readonly dateTime: NestedDateTime['dateTime'];
  // dateTime เป็น required เสมอสำหรับ timed events
}

/**
 * Union of required start/end time formats for insertion.
 * ต้องส่ง start/end เป็นหนึ่งในสอง format นี้
 */
export type NestedDateRequired = NestedDateOnlyRequired | NestedDateTimeRequired;

/**
 * Request body for inserting an event.
 * extends DeepPartial<EventResource> = ทุก field optional ยกเว้น start และ end
 */
export interface EventResourceInsertBody extends DeepPartial<EventResource> {
  /** The (inclusive) start time of the event. */
  readonly start: NestedDateRequired;
  // start เป็น required เสมอ (override จาก DeepPartial)

  /** The (exclusive) end time of the event. */
  readonly end: NestedDateRequired;
  // end เป็น required เสมอ (override จาก DeepPartial)
}

/**
 * Parameter options for the events.insert method.
 * ใช้เมื่อเรียก CalendarService.insertEvent()
 */
export interface EventResourceInsertOptions {
  /** Calendar identifier. Use "primary" for the logged-in user. */
  readonly calendarId: string;
  // "primary" = calendar หลักของ user ที่ login อยู่

  /** The event data to insert. */
  readonly body: EventResourceInsertBody;
  // request body ที่ส่งไปยัง API

  /** Query parameters for the insert request. */
  readonly params?: {
    /** Version of conference data supported by the client. */
    readonly conferenceDataVersion?: number;
    // 0: ไม่รองรับ conference data | 1: รองรับ

    /** The maximum number of attendees to include in the response. */
    readonly maxAttendees?: number;

    /** Whether to send notifications about the creation of the new event (deprecated). */
    readonly sendNotifications: boolean;
    // deprecated: ใช้ sendUpdates แทน

    /** Whether to send updates to attendees. */
    readonly sendUpdates?: 'all' | 'externalOnly' | 'none';
    // all: ส่ง email ให้ทุก attendees
    // externalOnly: ส่งเฉพาะ external attendees
    // none: ไม่ส่ง email

    /** Whether the client supports attachments. */
    readonly supportsAttachments?: boolean;
  };
}

// -------------------- EventsResource --------------------

/**
 * A list of events returned by events.list.
 * response จาก Google Calendar events.list API
 */
export interface EventsResource extends CalendarResource<'events'> {
  /** Title of the calendar. */
  readonly summary: string;
  // ชื่อ calendar (ไม่ใช่ชื่อ event)

  /** Description of the calendar. */
  readonly description: string;
  // คำอธิบาย calendar

  /** Last modification time of the calendar (as a RFC3339 timestamp). Read-only. */
  readonly updated: datetime;
  // เวลา update ล่าสุดของ calendar

  /** The time zone of the calendar. */
  readonly timeZone: string;
  // timezone ของ calendar เช่น "Asia/Bangkok"

  /** The user's access role for this calendar. */
  readonly accessRole: 'none' | 'freeBusyReader' | 'reader' | 'writer' | 'owner';
  // สิทธิ์ของ user ใน calendar นี้:
  //   none: ไม่มีสิทธิ์
  //   freeBusyReader: เห็นแค่ free/busy
  //   reader: อ่านได้
  //   writer: เพิ่ม/แก้ไขได้
  //   owner: เจ้าของ (สิทธิ์สูงสุด)

  /** The default reminders on the calendar for the authenticated user. */
  readonly defaultReminders: readonly {
    /** The method used by this reminder. */
    readonly method: string;
    /** Number of minutes before the start of the event. */
    readonly minutes: number;
  }[];

  /** Token used to access the next page of this result. */
  readonly nextPageToken?: string;
  // ถ้ามี: มีข้อมูลหน้าต่อไป ส่งกลับมาใน request หน้าต่อไปเพื่อ pagination

  /** Token used to retrieve only changed entries since this result was returned. */
  readonly nextSyncToken?: string;
  // สำหรับ incremental sync: ส่ง syncToken ครั้งต่อไปเพื่อดึงเฉพาะ events ที่เปลี่ยนแปลง

  /** List of events on the calendar. */
  readonly items: readonly EventResource[];
  // array ของ events ที่ดึงมา
}

/**
 * Options for filtering and paginating the events.list request.
 * ใช้เมื่อเรียก CalendarService.eventsResource()
 */
export interface EventsResourceQueryOptions {
  /** Calendar identifier. */
  readonly calendarId: string;

  /** Query parameters for the list request. */
  readonly params?: {
    /** Event types to return. */
    readonly eventTypes?: readonly EventType[];
    // กรอง event ตาม type (default, birthday, ฯลฯ)

    /** Specifies an event's iCalendar UID to filter by. */
    readonly iCalUID?: string;

    /** The maximum number of attendees to include in the response. */
    readonly maxAttendees?: number;

    /** Maximum number of events returned on one result page. */
    readonly maxResults?: number;
    // จำนวน events ต่อหน้า (default 250, max 2500)

    /** The order of the events returned in the result. */
    readonly orderBy?: 'startTime' | 'updated';
    // startTime: เรียงตามเวลาเริ่มต้น (ต้องใช้ singleEvents: true)
    // updated: เรียงตามเวลา update

    /** Token specifying which result page to return. */
    readonly pageToken?: string;
    // token สำหรับดึงหน้าถัดไป (จาก nextPageToken ของ response ก่อนหน้า)

    /** Extended properties constraint for private properties. */
    readonly privateExtendedProperty?: readonly string[];
    // กรองตาม extended properties private

    /** Free text search terms to find events matching in any field. */
    readonly q?: string;
    // text search (ค้นหา events ที่มี text นี้)

    /** Extended properties constraint for shared properties. */
    readonly sharedExtendedProperty?: readonly string[];

    /** Whether to include deleted events in the result. */
    readonly showDeleted?: boolean;
    // true: รวม deleted events ด้วย

    /** Whether to include hidden invitations in the result. */
    readonly showHiddenInvitations?: boolean;

    /** Whether to expand recurring events into instances. */
    readonly singleEvents?: boolean;
    // true: expand recurring events เป็น individual instances
    // (จำเป็นถ้าต้องการเรียงตาม startTime)

    /** Token obtained from the nextSyncToken field. */
    readonly syncToken?: string;
    // สำหรับ incremental sync: ดึงเฉพาะ events ที่เปลี่ยนแปลงตั้งแต่ sync ครั้งล่าสุด

    /** Upper bound (exclusive) for an event's start time. */
    readonly timeMax?: datetime;
    // ดึง events ที่ start ก่อน timeMax (exclusive)

    /** Lower bound (inclusive) for an event's end time. */
    readonly timeMin?: datetime;
    // ดึง events ที่ end หลัง timeMin (inclusive)

    /** Time zone used in the response. */
    readonly timeZone?: string;
    // timezone สำหรับ timeMin, timeMax, และ start/end ใน response

    /** Lower bound for an event's last modification time. */
    readonly updatedMin?: datetime;
    // ดึง events ที่ updated หลัง updatedMin (incremental updates)
  };
}
