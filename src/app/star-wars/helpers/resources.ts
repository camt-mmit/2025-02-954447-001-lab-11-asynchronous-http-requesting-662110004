// ไฟล์นี้รวม helper functions สำหรับดึงข้อมูลจาก SWAPI (Star Wars API)
// มีทั้งแบบ fetch ธรรมดา และแบบ Angular httpResource (reactive)

import { httpResource } from '@angular/common/http';
// httpResource คือ Angular signal-based resource สำหรับ HTTP requests
// คืนค่าเป็น object ที่มี .value(), .isLoading(), .error(), .hasValue()
// Angular จะ re-fetch อัตโนมัติเมื่อ parameter ใน factory function เปลี่ยน

import { Film, Person, Planet, ResultsList } from '../types';
// import types ของข้อมูลจาก SWAPI

// =============================================================
// Generic Fetch Helper (ใช้ browser Fetch API ธรรมดา)
// =============================================================

// Overload signatures สำหรับ TypeScript type narrowing:
export async function fetchResource<T>(url: string, abortSignal?: AbortSignal | null): Promise<T>;
// เมื่อ url เป็น string แน่นอน return T (ไม่เป็น null)

export async function fetchResource<T>(
  url: string | null,
  abortSignal?: AbortSignal | null,
): Promise<T | null>;
// เมื่อ url อาจเป็น null return T | null

export async function fetchResource<T>(
  url: string | null,
  abortSignal: AbortSignal | null = null,
  // abortSignal ใช้ยกเลิก request เมื่อ component ถูก destroy (ป้องกัน memory leak)
): Promise<T | null> {
  if (url == null) {
    return null;
    // ถ้า url เป็น null/undefined return null ทันที ไม่ต้อง fetch
  }

  const res = await fetch(url, { signal: abortSignal });
  // fetch ข้อมูลจาก URL พร้อม abortSignal
  // ถ้า abortSignal ถูก abort จะ throw AbortError

  return await res.json();
  // parse response เป็น JSON และ return เป็น type T
}

// =============================================================
// API Configuration
// =============================================================

const entryPointURL = 'https://swapi.dev/api';
// Base URL ของ Star Wars API (SWAPI) ใช้ทุก resource functions

// =============================================================
// Query Parameters Interface
// =============================================================

export interface ResultsListParams {
  readonly search?: string; // ค้นหาตาม keyword
  readonly page?: string;   // หมายเลขหน้า (string เพราะมาจาก URL query params)
}

// =============================================================
// People (People API)
// =============================================================

export function peopleListResource(params: () => ResultsListParams) {
  // factory function รับ function ที่ return params
  // ใช้ function เพราะ Angular ต้องสามารถ track signals ที่อยู่ใน params() ได้

  return httpResource<ResultsList<Person>>(() => ({
    // สร้าง httpResource ที่ track params signal
    url: `${entryPointURL}/people`,
    // endpoint สำหรับ list ของ people
    params: { ...params() },
    // ส่ง query params เช่น ?search=luke&page=2
  }));
}

export function personResource(id: () => string) {
  // ดึงข้อมูล person 1 คนตาม id
  // id เป็น function เพื่อ track signal

  return httpResource<Person>(() => `${entryPointURL}/people/${id()}`);
  // เมื่อ id() เปลี่ยน Angular จะ re-fetch อัตโนมัติ
}

// =============================================================
// Films (Films API)
// =============================================================

export function filmsListResource(params: () => ResultsListParams) {
  // ดึงรายการ films ด้วย search + pagination

  return httpResource<ResultsList<Film>>(() => ({
    url: `${entryPointURL}/films`,
    params: { ...params() },
  }));
}

export function filmResource(id: () => string) {
  // ดึงข้อมูล film 1 เรื่องตาม id
  return httpResource<Film>(() => `${entryPointURL}/films/${id()}`);
}

// =============================================================
// Planets (Planets API)
// =============================================================

export function planetsListResource(params: () => ResultsListParams) {
  // ดึงรายการดาวเคราะห์ด้วย search + pagination

  return httpResource<ResultsList<Planet>>(() => ({
    url: `${entryPointURL}/planets`,
    params: { ...params() },
  }));
}

export function planetResource(id: () => string) {
  // ดึงข้อมูลดาว 1 ดวงตาม id
  return httpResource<Planet>(() => `${entryPointURL}/planets/${id()}`);
}
