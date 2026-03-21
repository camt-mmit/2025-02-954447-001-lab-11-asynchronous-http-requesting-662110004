// ไฟล์นี้กำหนด routing ทั้งหมดของ Google module
// ถูกโหลดแบบ lazy จาก app.routes.ts เมื่อ user เข้า /google

import { Routes } from '@angular/router';
import { googleOauthConfig } from './config';
// OAuth configuration (client ID, secret, endpoints)

import { formDirtyComfirmation } from './helpers';
// Dialog ยืนยันก่อน leave page ที่มีข้อมูลค้างอยู่

import { AuthorizationPage } from './pages/authorization-page/authorization-page';
// Page จัดการ OAuth callback (รับ code และ exchange เป็น token)

import { EventInsertPage } from './pages/event-insert-page/event-insert-page';
// Page form สร้าง Calendar event ใหม่

import { EventsListPage } from '../google/pages/event-list-page/event-list-page';
// Page แสดงรายการ Calendar events

import { GoogleRoot } from './pages/google-root/google-root';
// Root layout component (nav + user profile + sign in/out)

import { PeopleListPage } from './pages/people-list-page/people-list-page';
// Page แสดงรายชื่อผู้ติดต่อ (Google Contacts)

import { PeopleCreatePage } from './pages/people-create-page/people-create-page';
// Page form สร้าง contact ใหม่

import { FormPage } from './pages/types';
// Interface สำหรับ page ที่มี form (dirty check)

import { CalendarService } from './services/calendar.service';
// Service จัดการ Google Calendar API

import { PeopleService } from './services/people.service';
// Service จัดการ Google People API

import { OauthClient } from '../google/services/oauth.clients';
// Service จัดการ OAuth 2.0 flow (token management)

import { OAUTH_CLIENT_CONFIGURATION } from './types/services';
// Injection token สำหรับ OAuth config

export default [
  {
    path: '',
    // path ว่าง = /google

    providers: [
      // providers ที่ scope อยู่ใน /google route และ children ทั้งหมด
      // สร้างใหม่เมื่อ navigate เข้า /google, destroy เมื่อ navigate ออก

      { provide: OAUTH_CLIENT_CONFIGURATION, useValue: googleOauthConfig },
      // ลงทะเบียน OAuth config เพื่อให้ OauthClient inject ได้

      OauthClient,
      // OAuth client service (manage tokens)

      CalendarService,
      // Google Calendar API service

      PeopleService,
      // Google People API service
    ],

    children: [
      {
        path: 'authorization',
        // /google/authorization - OAuth callback page
        data: { fullPage: true },
        // custom data ที่ส่งให้ component (ไม่ได้ใช้ตอนนี้)
        component: AuthorizationPage,
        // รับ ?code=&state= จาก Google แล้ว exchange เป็น token
      },

      {
        path: '',
        component: GoogleRoot,
        // Layout wrapper: แสดง nav + user info ถ้า login แล้ว
        // หรือ Sign In button ถ้ายังไม่ login

        children: [
          { path: '', redirectTo: 'events', pathMatch: 'full' },
          // /google → redirect ไป /google/events

          {
            path: 'events',
            // /google/events
            children: [
              { path: '', component: EventsListPage },
              // /google/events = รายการ events

              {
                path: 'insert',
                // /google/events/insert = form สร้าง event ใหม่

                canDeactivate: [
                  (component: Partial<FormPage>) => {
                    // Guard ป้องกัน user leave page โดยไม่ตั้งใจ
                    if (component.dirty?.() ?? true) {
                      // ถ้า form มีการแก้ไข (dirty) หรือไม่รู้สถานะ
                      return formDirtyComfirmation();
                      // แสดง confirm dialog: ถ้าตอบ Yes = leave, No = stay
                    } else {
                      return true;
                      // form ไม่ dirty = leave ได้เลยโดยไม่ต้องถาม
                    }
                  },
                ],
                component: EventInsertPage,
              },
            ],
          },

          {
            path: 'people',
            // /google/people
            children: [
              { path: '', component: PeopleListPage },
              // /google/people = รายการ contacts

              {
                path: 'create',
                // /google/people/create = form สร้าง contact ใหม่

                canDeactivate: [
                  (component: Partial<FormPage>) => {
                    if (component.dirty?.() ?? true) {
                      return formDirtyComfirmation();
                    } else {
                      return true;
                    }
                  },
                ],
                component: PeopleCreatePage,
              },
            ],
          },
        ],
      },
    ],
  },
] as Routes;
