// ไฟล์นี้คือ Unit Test สำหรับ GoogleRoot component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture: test wrapper
// TestBed: Angular testing module

import { GoogleRoot } from './google-root';
// layout component ของ Google module

describe('GoogleRoot', () => {
  let component: GoogleRoot;
  let fixture: ComponentFixture<GoogleRoot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GoogleRoot]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoogleRoot);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ accessTokenData resource โหลดเสร็จ
    // หมายเหตุ: production component ดึง token จาก localStorage
    // test จริงต้องการ mock OauthClient
  });

  it('should create', () => {
    // smoke test
    expect(component).toBeTruthy();
  });
});
