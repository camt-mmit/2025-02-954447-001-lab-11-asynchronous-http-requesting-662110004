// ไฟล์นี้คือ Unit Test สำหรับ OauthClient service
// สร้างโดย Angular CLI เป็น boilerplate test

import { TestBed } from '@angular/core/testing';
// TestBed: Angular testing module

import { OauthClient } from '../services/oauth.clients';
// service ที่จะทดสอบ (OAuth 2.0 + PKCE implementation)

describe('OauthClient', () => {
  let service: OauthClient;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    // หมายเหตุ: OauthClient ต้องการ OAUTH_CLIENT_CONFIGURATION (InjectionToken)
    // ในการทดสอบจริงต้อง provide mock configuration:
    // { provide: OAUTH_CLIENT_CONFIGURATION, useValue: mockConfig }

    service = TestBed.inject(OauthClient);
    // inject OauthClient จาก DI container
  });

  it('should be created', () => {
    // smoke test: ตรวจว่า service สร้างได้
    expect(service).toBeTruthy();
  });
});
