// ไฟล์นี้คือ Service สำหรับจัดการ Google Calendar API
// ครอบคลุมการดึงรายการ events และการสร้าง event ใหม่

import { HttpClient, HttpParams } from '@angular/common/http';
// HttpClient สำหรับ HTTP requests
// HttpParams สำหรับ build query string parameters

import { Injectable, ResourceRef, inject } from '@angular/core';
// Injectable: decorator ทำให้ class inject ได้
// ResourceRef: type ของ Angular resource reference
// inject: DI function

import { rxResource } from '@angular/core/rxjs-interop';
// rxResource: สร้าง Angular resource จาก Observable (RxJS interop)
// ใช้แทน httpResource เพราะต้องการ stream (ข้อมูลอัปเดตได้)

import { defer, firstValueFrom, switchMap } from 'rxjs';
// defer: สร้าง Observable ที่ evaluate factory เมื่อ subscribe (lazy)
// firstValueFrom: แปลง Observable เป็น Promise (รับค่าแรก)
// switchMap: เมื่อ source emit ให้ unsubscribe เก่าและ subscribe ใหม่

import {
  EventResource,
  EventResourceInsertOptions,
  EventsResource,
  EventsResourceQueryOptions,
} from '../types/google/calendar';
// TypeScript types สำหรับ Google Calendar API

import { OauthClient } from './oauth.clients';
// OAuth service สำหรับดึง Authorization headers

const apiUrl = 'https://www.googleapis.com/calendar/v3';
// Base URL ของ Google Calendar API v3

@Injectable({
  providedIn: 'root',
  // registered globally แต่ scope จำกัดด้วย route providers ใน google/routes.ts
})
export class CalendarService {

  private readonly oauthClient = inject(OauthClient);
  // inject OAuth client เพื่อดึง Authorization headers

  private readonly http = inject(HttpClient);
  // inject HttpClient สำหรับ HTTP requests

  eventsResource(
    options: () => EventsResourceQueryOptions | undefined,
    // options เป็น signal function ที่ return query options
    // เมื่อ options() เปลี่ยน rxResource จะ re-fetch อัตโนมัติ
  ): ResourceRef<EventsResource | undefined> {
    // return ResourceRef แบบ full (ไม่ใช่ readonly) เพราะ EventsListPage ต้องการ reload

    return rxResource({
      params: options,
      // params เป็น signal ที่ track options function

      stream: ({ params: options }) =>
        // stream คือ factory ที่สร้าง Observable สำหรับ each params value

        defer(async () => ({
          ...(await this.oauthClient.getAuthorizationHeaders()),
          // defer: รอจนกว่าจะ subscribe ก่อน execute async getAuthorizationHeaders()
          // ทำให้ token refresh ทำงานก่อน request จริง
        })).pipe(
          switchMap((headers) =>
            // เมื่อได้ headers แล้ว ทำ HTTP request
            this.http.get<EventsResource>(`${apiUrl}/calendars/${options.calendarId}/events`, {
              // calendarId เช่น 'primary' = Google Calendar หลักของ user
              params: new HttpParams({ fromObject: options.params ?? {} }),
              // แปลง options.params object เป็น query string
              headers,
              // ใส่ Authorization header
            }),
          ),
        ),
    });
  }

  insertEvent(options: EventResourceInsertOptions): Promise<EventResource> {
    // สร้าง Calendar event ใหม่
    // return Promise (ไม่ใช่ resource) เพราะเป็น one-time action

    return firstValueFrom(
      defer(async () => ({
        ...(await this.oauthClient.getAuthorizationHeaders()),
        // ดึง headers ก่อน request
      })).pipe(
        switchMap((headers) =>
          this.http.post<EventResource>(
            `${apiUrl}/calendars/${options.calendarId}/events`,
            // POST ไปยัง calendar events endpoint
            options.body,
            // request body = event data (summary, start, end, description)
            {
              params: new HttpParams({ fromObject: options.params ?? {} }),
              headers,
            },
          ),
        ),
      ),
    );
  }
}
