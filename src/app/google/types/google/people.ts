// ไฟล์นี้ประกาศ TypeScript types ทั้งหมดสำหรับ Google People API (Contacts)
// อ้างอิงจาก: https://developers.google.com/people/api/rest/v1/people
// แต่ละ interface แทน field ต่างๆ ของ Google Contact (Person resource)

import { GoogleResource } from '../google';
// base interface ที่มี etag property

// =====================================================================
// Enum-like Types (String Unions)
// =====================================================================

/** The source type for the data. */
export type SourceType =
  | 'SOURCE_TYPE_UNSPECIFIED' // ไม่ระบุ source type
  | 'ACCOUNT'                 // Google Account
  | 'PROFILE'                 // Google Profile
  | 'DOMAIN_PROFILE'          // Google Workspace domain profile
  | 'CONTACT'                 // Google Contact ที่สร้างโดย user
  | 'OTHER_CONTACT'           // contact จาก "Other contacts"
  | 'DOMAIN_CONTACT';         // Workspace domain contact

/** The type of the person object. */
export type ObjectType = 'OBJECT_TYPE_UNSPECIFIED' | 'PERSON' | 'PAGE';
// PERSON: บัญชี Google ของบุคคล | PAGE: Google Page (เช่น Business)

/** The Google user type. */
export type UserType = 'USER_TYPE_UNKNOWN' | 'GOOGLE_USER' | 'GPLUS_USER' | 'GOOGLE_APPS_USER';
// ประเภท Google account ของ user

/** The content type of a biography. */
export type BiographyContentType = 'CONTENT_TYPE_UNSPECIFIED' | 'TEXT_PLAIN' | 'TEXT_HTML';
// ประเภท format ของ biography text

/** The age range of the person. */
export type AgeRange =
  | 'AGE_RANGE_UNSPECIFIED'
  | 'LESS_THAN_EIGHTEEN'       // อายุน้อยกว่า 18
  | 'EIGHTEEN_TO_TWENTY_ONE'   // อายุ 18-21
  | 'OLDER_THAN_TWENTY_ONE';   // อายุมากกว่า 21

/** Standard field types for categorized data. */
export type FieldType = 'home' | 'work' | 'other' | 'mobile' | 'fax' | 'pager' | string;
// ประเภทของ field เช่น phone/email type
// string: รองรับ custom type ที่ user กำหนดเอง

// =====================================================================
// Metadata Interfaces
// =====================================================================

/** Metadata about a person. */
export interface PersonMetadata {
  // ข้อมูล meta ระดับ person: sources, deleted status

  /** The sources of data for the person. */
  readonly sources: readonly Source[];
  // ข้อมูลมาจากหลาย source: เช่น Contact + Profile

  /** Output only. Any former resource names this person has had. */
  readonly previousResourceNames: readonly string[];
  // resource names เดิมของ person (ถ้าเคยถูก rename)

  /** Output only. Resource names of people linked to this resource. */
  readonly linkedPeopleResourceNames: readonly string[];
  // resource names ของ person อื่นๆ ที่เชื่อมโยงกัน

  /** Output only. True if the person resource has been deleted. */
  readonly deleted: boolean;
  // true ถ้า contact ถูกลบแล้ว (ยังปรากฏใน sync results)
}

/** The source of a field. */
export interface Source {
  // แหล่งที่มาของ field data (มาจาก account ไหน, updated เมื่อไร)

  /** The source type. */
  readonly type: SourceType;

  /** The unique identifier within the source type. */
  readonly id: string;
  // ID ภายใน source type เช่น Google Account ID

  /** Only populated in person.metadata.sources. The HTTP entity tag of the source. */
  readonly etag: string;
  // HTTP entity tag สำหรับ cache validation ของ source นี้

  /** Output only. Last update timestamp in RFC3339 UTC "Zulu" format. */
  readonly updateTime: string;
  // เวลา update ล่าสุด เช่น "2026-03-16T10:00:00Z"

  /** Output only. Metadata about a source of type PROFILE. */
  readonly profileMetadata: ProfileMetadata;
  // metadata เพิ่มเติมสำหรับ PROFILE source (objectType, userTypes)
}

/** The metadata about a profile. */
export interface ProfileMetadata {
  /** Output only. The type of the person object. */
  readonly objectType: ObjectType;
  // PERSON หรือ PAGE

  /** Output only. The user types. */
  readonly userTypes: readonly UserType[];
  // array เพราะ person อาจเป็นหลาย user type
}

/** The metadata about a field. */
export interface FieldMetadata {
  // metadata สำหรับ field แต่ละตัว เช่น email address, phone number

  /** True if the field is the primary field for the source. */
  readonly primary: boolean;
  // true ถ้าเป็น primary field ของ source นี้
  // เช่น primary email address

  /** Output only. True if the field is verified by the corresponding domain admin. */
  readonly verified: boolean;
  // true ถ้า field ถูก verify โดย domain admin (Workspace)

  /** The source of the field. */
  readonly source: Source;
  // source ที่ field นี้มาจาก

  /** Output only. True if the field is the primary field for the source. */
  readonly sourcePrimary: boolean;
  // true ถ้าเป็น primary field ของ source นี้ (deprecated → ใช้ primary แทน)
}

// =====================================================================
// Person Field Interfaces
// =====================================================================

/** A person's name. */
export interface Name {
  /** Metadata about the name. */
  readonly metadata: FieldMetadata;

  /** The display name formatted according to the locale. */
  readonly displayName: string;
  // ชื่อที่แสดงผล (combined first + last) ตาม locale
  // เช่น "John Doe" หรือ "โดจอห์น" ตาม locale ของ viewer

  /** The display name with the last name first. */
  readonly displayNameLastFirst: string;
  // ชื่อ format นามสกุลก่อน เช่น "Doe, John"

  /** The family name (last name). */
  readonly familyName: string;
  // นามสกุล

  /** The given name (first name). */
  readonly givenName: string;
  // ชื่อ (first name)

  /** The middle name(s). */
  readonly middleName: string;
  // ชื่อกลาง

  /** The honorific prefixes, such as 'Mrs.' or 'Dr.' */
  readonly honorificPrefix: string;
  // คำนำหน้าชื่อ เช่น "นาย", "Dr.", "Mrs."

  /** The honorific suffixes, such as 'M.B.A.' */
  readonly honorificSuffix: string;
  // ปัจฉิม เช่น "Jr.", "M.D."

  /** The phonetic family name. */
  readonly phoneticFamilyName: string;
  // การออกเสียงนามสกุล (สำหรับ CJK ภาษา)

  /** The phonetic given name. */
  readonly phoneticGivenName: string;
  // การออกเสียงชื่อ

  /** The phonetic middle name. */
  readonly phoneticMiddleName: string;
  /** The phonetic honorific prefix. */
  readonly phoneticHonorificPrefix: string;
  /** The phonetic honorific suffix. */
  readonly phoneticHonorificSuffix: string;
}

/** A person's physical address. */
export interface Address {
  /** Metadata about the address. */
  readonly metadata: FieldMetadata;

  /** The complete address as a single string. */
  readonly formattedValue: string;
  // ที่อยู่ full format (รวมทุก field เป็น string เดียว)

  /** The type of the address. Custom or one of 'home', 'work', 'other'. */
  readonly type: FieldType;

  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
  // type ที่ translate ตาม locale เช่น "Home" → "บ้าน"

  /** The street address. */
  readonly streetAddress: string;
  /** The extended address. */
  readonly extendedAddress: string;
  // address ส่วนเพิ่มเติม เช่น ห้อง, ชั้น, อาคาร
  /** The city. */
  readonly city: string;
  /** The region (state/province). */
  readonly region: string;
  // รัฐ/จังหวัด
  /** The postal code. */
  readonly postalCode: string;
  /** The country. */
  readonly country: string;
  /** The ISO 3166-1 alpha-2 country code. */
  readonly countryCode: string;
  // รหัสประเทศ 2 ตัวอักษร เช่น "TH", "US"
}

/** A person's phone number. */
export interface PhoneNumber {
  /** Metadata about the phone number. */
  readonly metadata: FieldMetadata;

  /** The phone number. */
  readonly value: string;
  // เบอร์โทรศัพท์ (format อะไรก็ได้ที่ user กรอก)

  /** Output only. The phone number in canonical E.164 format. */
  readonly canonicalForm: string;
  // เบอร์ E.164 format เช่น "+66812345678" (normalized โดย Google)

  /** The type of the phone number. Custom or 'home', 'work', 'mobile', etc. */
  readonly type: FieldType;

  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
  // เช่น "Mobile" → "มือถือ"
}

/** Represents a whole or partial calendar date. */
export interface DateObject {
  // วันที่แบบ component-wise (ปี, เดือน, วัน แยกกัน)
  /** Year of date. Must be from 1 to 9999. */
  readonly year: number;
  /** Month of year. Must be from 1 to 12. */
  readonly month: number;
  /** Day of month. Must be from 1 to 31. */
  readonly day: number;
}

/** A person's email address. */
export interface EmailAddress {
  /** Metadata about the email address. */
  readonly metadata: FieldMetadata;

  /** The email address. */
  readonly value: string;
  // email address เช่น "user@example.com"

  /** The type of the email address. Custom or 'home', 'work', 'other'. */
  readonly type: FieldType;

  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;

  /** The display name of the email address. */
  readonly displayName: string;
  // ชื่อที่แสดงพร้อมกับ email เช่น "John Doe <john@example.com>"
}

/** A person's past or current organization. */
export interface Organization {
  /** Metadata about the organization. */
  readonly metadata: FieldMetadata;
  /** The type of the organization. Custom or 'work', 'school'. */
  readonly type: FieldType;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
  /** The start date when the person joined the organization. */
  readonly startDate: DateObject;
  /** The end date when the person left the organization. */
  readonly endDate: DateObject;
  /** True if the person is currently part of the organization. */
  readonly current: boolean;
  // true ถ้ายังทำงานอยู่
  /** The name of the organization. */
  readonly name: string;
  /** The phonetic name of the organization. */
  readonly phoneticName: string;
  /** The person's department at the organization. */
  readonly department: string;
  /** The person's title at the organization. */
  readonly title: string;
  // ตำแหน่งงาน
  /** The person's job description at the organization. */
  readonly jobDescription: string;
  /** The symbol of the organization. */
  readonly symbol: string;
  // ตัวย่อ/สัญลักษณ์ขององค์กร เช่น "GOOGL"
  /** The location of the organization. */
  readonly location: string;
  /** The domain name associated with the organization. */
  readonly domain: string;
  // domain ขององค์กร เช่น "google.com"
}

/** A person's birthday. */
export interface Birthday {
  /** Metadata about the birthday. */
  readonly metadata: FieldMetadata;
  /** The date of the birthday. */
  readonly date: DateObject;
  // วันเกิด (year อาจเป็น 0 ถ้าไม่รู้ปี)
  /** A free-form description of the birthday. */
  readonly text: string;
  // free text เช่น "January 1" (ถ้าไม่มี structured date)
}

/** A person's gender. */
export interface Gender {
  /** Metadata about the gender. */
  readonly metadata: FieldMetadata;
  /** The gender for the person. Custom or 'male', 'female', 'other'. */
  readonly value: string;
  /** Output only. The value translated and formatted in the viewer's locale. */
  readonly formattedValue: string;
  /** The pronoun used to address the person. */
  readonly addressMeAs: string;
  // สรรพนาม เช่น "he", "she", "they"
}

/** A person's photo. */
export interface Photo {
  /** Metadata about the photo. */
  readonly metadata: FieldMetadata;
  /** The URL of the photo. */
  readonly url: string;
  // URL ของรูปโปรไฟล์ Google
}

/** A person's biography. */
export interface Biography {
  /** Metadata about the biography. */
  readonly metadata: FieldMetadata;
  /** The short biography. */
  readonly value: string;
  // ประวัติส่วนตัวของ contact
  /** The content type of the biography. */
  readonly contentType: BiographyContentType;
  // TEXT_PLAIN หรือ TEXT_HTML
}

/** A person's age range. */
export interface AgeRangeType {
  /** Metadata about the age range. */
  readonly metadata: FieldMetadata;
  /** The age range. */
  readonly ageRange: AgeRange;
}

/** A person's group membership. */
export interface Membership {
  /** Metadata about the membership. */
  readonly metadata: FieldMetadata;
  /** The contact group membership. */
  readonly contactGroupMembership: {
    /** The contact group ID. */
    readonly contactGroupId: string;
    // ID ของ contact group เช่น "myContacts", "starred"
    /** The resource name for the contact group. */
    readonly contactGroupResourceName: string;
    // resource name เช่น "contactGroups/myContacts"
  };
  /** The domain membership. */
  readonly domainMembership: {
    /** True if the person is in the viewer's Google Workspace domain. */
    readonly inViewerDomain: boolean;
    // true ถ้า contact อยู่ใน Workspace domain เดียวกัน
  };
}

/** A person's instant messaging client. */
export interface ImClient {
  /** Metadata about the IM client. */
  readonly metadata: FieldMetadata;
  /** The user name used in the IM client. */
  readonly username: string;
  /** The type of the IM client. Custom or 'home', 'work', 'other'. */
  readonly type: FieldType;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
  /** The protocol of the IM client. Custom or 'aim', 'msn', 'yahoo', 'skype', etc. */
  readonly protocol: string;
  // โปรโตคอล IM เช่น "skype", "telegram"
  /** Output only. The protocol translated and formatted in the viewer's locale. */
  readonly formattedProtocol: string;
}

/** A person's associated URL. */
export interface Url {
  /** Metadata about the URL. */
  readonly metadata: FieldMetadata;
  /** The URL. */
  readonly value: string;
  /** The type of the URL. Custom or 'home', 'work', 'blog', 'profile', etc. */
  readonly type: FieldType;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
}

/** A person's occupation. */
export interface Occupation {
  /** Metadata about the occupation. */
  readonly metadata: FieldMetadata;
  /** The occupation; for example, 'Software Engineer'. */
  readonly value: string;
  // อาชีพ เช่น "Software Engineer"
}

/** A person's interest. */
export interface Interest {
  /** Metadata about the interest. */
  readonly metadata: FieldMetadata;
  /** The interest; for example, 'Skiing'. */
  readonly value: string;
  // ความสนใจ เช่น "Photography"
}

/** A person's skill. */
export interface Skill {
  /** Metadata about the skill. */
  readonly metadata: FieldMetadata;
  /** The skill; for example, 'JavaScript'. */
  readonly value: string;
  // ทักษะ เช่น "TypeScript", "Project Management"
}

/** A person's location. */
export interface Location {
  /** Metadata about the location. */
  readonly metadata: FieldMetadata;
  /** The free-form value of the location. */
  readonly value: string;
  /** The type of the location. Custom or 'home', 'work'. */
  readonly type: FieldType;
  /** True if the location is the person's current location. */
  readonly current: boolean;
  // true ถ้าเป็น location ปัจจุบัน
}

/** A person's relation to another person. */
export interface Relation {
  /** Metadata about the relation. */
  readonly metadata: FieldMetadata;
  /** The name of the other person this relation refers to. */
  readonly person: string;
  // ชื่อของ person ที่เกี่ยวข้อง
  /** The type of the relation. Custom or 'spouse', 'child', 'mother', etc. */
  readonly type: string;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
}

/** A person's event. */
export interface Event {
  // event สำคัญของ person เช่น วันครบรอบ
  /** Metadata about the event. */
  readonly metadata: FieldMetadata;
  /** The date of the event. */
  readonly date: DateObject;
  /** The type of the event. Custom or 'anniversary', 'other'. */
  readonly type: string;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
}

/** A person's external ID. */
export interface ExternalId {
  /** Metadata about the external ID. */
  readonly metadata: FieldMetadata;
  /** The value of the external ID. */
  readonly value: string;
  /** The type of the external ID. Custom or 'account', 'customer', 'network'. */
  readonly type: string;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
}

/** A person's nickname. */
export interface Nickname {
  /** Metadata about the nickname. */
  readonly metadata: FieldMetadata;
  /** The nickname. */
  readonly value: string;
  /** The type of the nickname. */
  readonly type: 'DEFAULT' | 'MAIDEN_NAME' | 'INITIALS' | 'GPLUS' | 'OTHER_NAME';
  // DEFAULT: ชื่อเล่นทั่วไป
  // MAIDEN_NAME: ชื่อสกุลก่อนแต่งงาน
  // INITIALS: ตัวย่อชื่อ
  // GPLUS: Google+ nickname
}

/** A person's file-as. */
export interface FileAs {
  /** Metadata about the file-as. */
  readonly metadata: FieldMetadata;
  /** The file-as value. */
  readonly value: string;
  // ชื่อที่ใช้สำหรับ sort/file contact เช่น "Doe, John"
}

/** A person's locale preference. */
export interface Locale {
  /** Metadata about the locale. */
  readonly metadata: FieldMetadata;
  /** The Unicode BCP 47 language tag, such as 'en-US'. */
  readonly value: string;
  // locale preference เช่น "th-TH", "en-US"
}

/** A person's miscellaneous keyword. */
export interface MiscKeyword {
  /** Metadata about the miscellaneous keyword. */
  readonly metadata: FieldMetadata;
  /** The value of the miscellaneous keyword. */
  readonly value: string;
  /** The type of the miscellaneous keyword. */
  readonly type:
    | 'TYPE_UNSPECIFIED'
    | 'OUTLOOK_BILLING_INFORMATION'  // ข้อมูลการเรียกเก็บเงิน Outlook
    | 'OUTLOOK_DIRECTORY_SERVER'     // directory server Outlook
    | 'OUTLOOK_KEYWORD'              // keyword ทั่วไป Outlook
    | 'OUTLOOK_MILEAGE'             // mileage Outlook
    | 'OUTLOOK_PRIORITY'             // ระดับความสำคัญ Outlook
    | 'OUTLOOK_SENSITIVITY'          // ความเป็นส่วนตัว Outlook
    | 'OUTLOOK_USER';                // user-defined field Outlook
}

/** Arbitrary client data that is owned by the client. */
export interface ClientData {
  /** Metadata about the client data. */
  readonly metadata: FieldMetadata;
  /** The client-specified key of the client data. */
  readonly key: string;
  // key ที่ app กำหนดเอง
  /** The client-specified value of the client data. */
  readonly value: string;
  // value ที่ app กำหนดเอง
  // ใช้ store custom data ที่ app ต้องการ โดยไม่ affect Google Contacts UI
}

/** A person's user-defined data. */
export interface UserDefined {
  /** Metadata about the user-defined data. */
  readonly metadata: FieldMetadata;
  /** The end user specified key of the user-defined data. */
  readonly key: string;
  // label ที่ user กำหนดเอง
  /** The end user specified value of the user-defined data. */
  readonly value: string;
  // value ที่ user กำหนดเอง
}

/** A person's SIP address. */
export interface SipAddress {
  /** Metadata about the SIP address. */
  readonly metadata: FieldMetadata;
  /** The SIP address in the form 'sip:user@host'. */
  readonly value: string;
  // SIP URI เช่น "sip:user@example.com" สำหรับ VoIP
  /** The type of the SIP address. Custom or 'home', 'work', 'other'. */
  readonly type: FieldType;
  /** Output only. The type translated and formatted in the viewer's locale. */
  readonly formattedType: string;
}

/** A person's cover photo. */
export interface CoverPhoto {
  /** Metadata about the cover photo. */
  readonly metadata: FieldMetadata;
  /** The URL of the cover photo. */
  readonly url: string;
  // URL ของรูป cover photo (ไม่ใช่ profile picture)
  /** True if the cover photo is the default cover photo. */
  readonly default: boolean;
  // true ถ้าใช้ default cover photo
}

// =====================================================================
// Main Person Interface
// =====================================================================

/**
 * Information about a person merged from various data sources.
 * ข้อมูล contact ที่รวบรวมจากหลาย source (Contact, Profile, Domain, ฯลฯ)
 * @see https://developers.google.com/people/api/rest/v1/people
 */
export interface Person extends GoogleResource {
  // extends GoogleResource: มี etag property

  /** The resource name for the person, assigned by the server. Form: `people/{person_id}`. */
  readonly resourceName: `people/${string}`;
  // unique identifier เช่น "people/c12345678901234567"
  // ใช้สำหรับ API calls เช่น GET /people/c12345678901234567

  /** Output only. Metadata about the person. */
  readonly metadata: PersonMetadata;
  // ข้อมูล meta: sources, deleted, linked people

  /** The person's names. This field is a singleton for contact sources. */
  readonly names: readonly Name[];
  // array เพราะ person อาจมีชื่อจากหลาย source
  // ใช้ names[0] สำหรับ primary name

  /** The person's nicknames. */
  readonly nicknames: readonly Nickname[];

  /** Output only. The person's photos. */
  readonly photos: readonly Photo[];
  // รูปโปรไฟล์ (อาจมีหลายรูปจากหลาย source)
  // photos[0].url = primary profile picture

  /** Output only. The person's cover photos. */
  readonly coverPhotos: readonly CoverPhoto[];

  /** The person's genders. This field is a singleton for contact sources. */
  readonly genders: readonly Gender[];

  /** The person's birthdays. This field is a singleton for contact sources. */
  readonly birthdays: readonly Birthday[];

  /** Output only. The person's age ranges. */
  readonly ageRanges: readonly AgeRangeType[];

  /** The person's biographies. This field is a singleton for contact sources. */
  readonly biographies: readonly Biography[];

  /** The person's email addresses. Limited to 100 for list operations. */
  readonly emailAddresses: readonly EmailAddress[];
  // email addresses ทั้งหมด (สูงสุด 100 สำหรับ list operations)

  /** The person's phone numbers. Limited to 100 for list operations. */
  readonly phoneNumbers: readonly PhoneNumber[];
  // phone numbers ทั้งหมด (สูงสุด 100)

  /** The person's street addresses. */
  readonly addresses: readonly Address[];

  /** The person's instant messaging clients. */
  readonly imClients: readonly ImClient[];

  /** The person's SIP addresses. */
  readonly sipAddresses: readonly SipAddress[];

  /** The person's associated URLs. */
  readonly urls: readonly Url[];

  /** The person's past or current organizations. */
  readonly organizations: readonly Organization[];

  /** The person's occupations. */
  readonly occupations: readonly Occupation[];

  /** The person's interests. */
  readonly interests: readonly Interest[];

  /** The person's skills. */
  readonly skills: readonly Skill[];

  /** The person's locations. */
  readonly locations: readonly Location[];

  /** The person's group memberships. */
  readonly memberships: readonly Membership[];
  // contact groups ที่ person นี้เป็นสมาชิก

  /** The person's relations. */
  readonly relations: readonly Relation[];

  /** The person's events. */
  readonly events: readonly Event[];
  // events สำคัญ เช่น วันครบรอบ

  /** The person's external IDs. */
  readonly externalIds: readonly ExternalId[];

  /** The person's file-ases. */
  readonly fileAses: readonly FileAs[];

  /** The person's locale preferences. */
  readonly locales: readonly Locale[];

  /** The person's miscellaneous keywords. */
  readonly miscKeywords: readonly MiscKeyword[];

  /** The person's client data. */
  readonly clientData: readonly ClientData[];

  /** The person's user defined data. */
  readonly userDefined: readonly UserDefined[];
}

// =====================================================================
// Search Types
// =====================================================================

// ---------- Search Contacts ----------
/**
 * Available fields that can be returned in the Person resource.
 * These are used to populate the readMask.
 * ใช้กับ personFields parameter เพื่อระบุว่าต้องการข้อมูล field ใดบ้าง
 * @see https://developers.google.com/people/api/rest/v1/people#resource:-person
 */
export type PersonFieldMask =
  | 'addresses'
  | 'ageRanges'
  | 'biographies'
  | 'birthdays'
  | 'calendarUrls'
  | 'clientData'
  | 'coverPhotos'
  | 'emailAddresses'
  | 'events'
  | 'externalIds'
  | 'fileAses'
  | 'genders'
  | 'imClients'
  | 'interests'
  | 'locales'
  | 'locations'
  | 'memberships'
  | 'metadata'
  | 'miscKeywords'
  | 'names'
  | 'nicknames'
  | 'occupations'
  | 'organizations'
  | 'phoneNumbers'
  | 'photos'
  | 'relations'
  | 'sipAddresses'
  | 'skills'
  | 'urls'
  | 'userDefined';
// ระบุ fields ที่ต้องการให้ API return เพื่อประหยัด bandwidth
// ตัวอย่าง: ['names', 'emailAddresses', 'phoneNumbers', 'photos']

/**
 * The source types to return for search.
 * @see https://developers.google.com/people/api/rest/v1/people/searchContacts#query-parameters
 */
export type ReadSourceType =
  | 'READ_SOURCE_TYPE_UNSPECIFIED'
  | 'READ_SOURCE_TYPE_CONTACT'  // ค้นหาใน personal contacts
  | 'READ_SOURCE_TYPE_PROFILE'; // ค้นหาใน Google Profiles (Workspace directory)

/**
 * Options for the people.searchContacts method.
 * ใช้เมื่อต้องการ search contacts ด้วย text query
 */
export interface SearchContactsOptions {
  /**
   * **Required**. The plain-text query for the request.
   * Matches prefix phrases of names, nicknames, email addresses, phone numbers, and organizations.
   */
  readonly query: string;
  // text ที่ต้องการค้นหา เช่น "John" หรือ "john@example.com"

  /**
   * **Required**. A field mask to restrict which fields on each person are returned.
   * Multiple fields can be specified as a comma-separated string.
   * @example "names,emailAddresses,phoneNumbers"
   */ readonly readMasks: readonly PersonFieldMask[];
  // fields ที่ต้องการ return

  /**
   * _Optional_. The number of results to return.
   * Defaults to 10 if not set. Maximum value is 30.
   */
  readonly pageSize?: number;

  /**
   * _Optional_. A mask of what source types to return.
   * Defaults to READ_SOURCE_TYPE_CONTACT if not set.
   */
  readonly sources?: readonly ReadSourceType[];
}

/**
 * The response to a search request for the authenticated user, given a query.
 * @see https://developers.google.com/people/api/rest/v1/SearchResponse
 */
export interface SearchContactsResponse {
  /** The list of search results. Each result contains the person resource matched. */
  readonly results: readonly SearchContactResult[];
}

/**
 * A result of a search query.
 * @see https://developers.google.com/people/api/rest/v1/SearchResponse#SearchResult
 */
export interface SearchContactResult {
  /** The person resource that matched the search query. */
  readonly person: Person;
  // person ที่ match กับ search query
}
