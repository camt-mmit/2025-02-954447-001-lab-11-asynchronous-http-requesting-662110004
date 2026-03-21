// ไฟล์นี้คือ Service สำหรับจัดการ Google People API (Contacts)
// ครอบคลุมการดึงรายชื่อผู้ติดต่อและการสร้าง contact ใหม่

import { HttpClient, HttpParams } from '@angular/common/http';
// HttpClient สำหรับ HTTP requests
// HttpParams สำหรับ build query string

import { Injectable, ResourceRef, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
// rxResource สร้าง resource จาก Observable stream

import { defer, firstValueFrom, switchMap } from 'rxjs';
// defer: lazy Observable evaluation
// firstValueFrom: Observable → Promise
// switchMap: cancel previous Observable เมื่อ source emit ใหม่

import { Person } from '../types/google/people';
// TypeScript type ของ Google Contact (Person resource)

import {
  ConnectionsListOptions,
  ConnectionsListResponse,
  ContactCreateOptions,
} from '../types/google/people/connections';
// Types สำหรับ People API request/response

import { OauthClient } from './oauth.clients';
// OAuth service สำหรับ Authorization headers

const apiUrl = 'https://people.googleapis.com/v1';
// Base URL ของ Google People API v1

@Injectable()
// Injectable ไม่มี providedIn เพราะ provided ใน route providers (google/routes.ts)
// ทำให้ service scope จำกัดอยู่ใน /google route เท่านั้น
export class PeopleService {
  private readonly oauthClient = inject(OauthClient);
  // inject OAuth client

  private readonly http = inject(HttpClient);

  connectionsResource(
    options: () => ConnectionsListOptions | undefined,
    // options signal function: เมื่อเปลี่ยน จะ re-fetch
  ): ResourceRef<ConnectionsListResponse | undefined> {
    return rxResource({
      params: options,
      // track options signal

      stream: ({ params: options }) =>
        defer(async () => ({
          ...(await this.oauthClient.getAuthorizationHeaders()),
        })).pipe(
          switchMap((headers) => {
            const { personFields, pageSize, pageToken, sortOrder, sources } = options;
            // destructure options

            let params = new HttpParams().set('personFields', personFields.join(','));
            // personFields ที่ต้องการดึง เช่น "names,emailAddresses,phoneNumbers,photos"
            // ต้องระบุเสมอ ไม่งั้น API return ข้อมูลน้อยมาก

            if (pageSize !== undefined) params = params.set('pageSize', pageSize);
            // จำนวน contacts ต่อหน้า

            if (pageToken !== undefined) params = params.set('pageToken', pageToken);
            // token สำหรับหน้าถัดไป

            if (sortOrder !== undefined) params = params.set('sortOrder', sortOrder);
            // เรียงลำดับ เช่น 'FIRST_NAME_ASCENDING'

            if (sources) {
              sources.forEach((s) => {
                params = params.append('sources', s);
                // ใช้ .append() ไม่ใช่ .set() เพราะ sources เป็น array param
                // ส่งเป็น ?sources=xxx&sources=yyy
              });
            }

            return this.http.get<ConnectionsListResponse>(`${apiUrl}/people/me/connections`, {
              // /people/me/connections = contacts ของ user ปัจจุบัน
              params,
              headers,
            });
          }),
        ),
    });
  }

  createContact(options: ContactCreateOptions): Promise<Person> {
    // สร้าง Google Contact ใหม่
    return firstValueFrom(
      defer(async () => ({
        ...(await this.oauthClient.getAuthorizationHeaders()),
      })).pipe(
        switchMap((headers) =>
          this.http.post<Person>(`${apiUrl}/people:createContact`, options.body, {
            // POST ไปยัง people:createContact endpoint
            // options.body = { names, emailAddresses, phoneNumbers }
            headers,
          }),
        ),
      ),
    );
  }
}
