// ไฟล์นี้คือ Unit Test สำหรับ AuthorizationPage component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture: test wrapper สำหรับ component
// TestBed: Angular testing module

import { AuthorizationPage } from './authorization-page';
// OAuth callback page ที่จะทดสอบ

describe('AuthorizationPage', () => {
  let component: AuthorizationPage;
  let fixture: ComponentFixture<AuthorizationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthorizationPage]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthorizationPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ ngOnInit เสร็จ (ซึ่งจะเรียก exchangeAuthorizationCode())
    // หมายเหตุ: ใน production ngOnInit เรียก OAuth service
    // ในการทดสอบจริงต้อง mock OauthClient และ Router
  });

  it('should create', () => {
    // smoke test: ตรวจว่า component สร้างได้
    expect(component).toBeTruthy();
  });
});
