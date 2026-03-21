// ไฟล์นี้คือ Unit Test สำหรับ CalendarService
// สร้างโดย Angular CLI เป็น boilerplate test สำหรับ service

import { TestBed } from '@angular/core/testing';
// TestBed: Angular testing module สำหรับ inject services

import { CalendarService } from './calendar.service';
// service ที่จะทดสอบ (wraps Google Calendar API)

describe('CalendarService', () => {
  let service: CalendarService;
  // service instance ที่ inject มาจาก TestBed

  beforeEach(() => {
    // setup synchronous (ไม่ต้องรอ async)

    TestBed.configureTestingModule({});
    // configure TestBed ด้วย empty config
    // หมายเหตุ: CalendarService อาจต้องการ OAUTH_CLIENT_CONFIGURATION และ HttpClient
    // ในการทดสอบจริงต้อง provide mocks เหล่านี้

    service = TestBed.inject(CalendarService);
    // inject CalendarService จาก TestBed DI container
  });

  it('should be created', () => {
    // smoke test: ตรวจว่า service inject ได้สำเร็จ
    expect(service).toBeTruthy();
  });
});
