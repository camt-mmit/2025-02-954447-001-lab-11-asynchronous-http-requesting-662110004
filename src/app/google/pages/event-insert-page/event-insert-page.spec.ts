// ไฟล์นี้คือ Unit Test สำหรับ EventInsertPage component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture, TestBed: Angular testing utilities

import { EventInsertPage } from './event-insert-page';
// page component สร้าง Calendar event ใหม่

describe('EventInsertPage', () => {
  let component: EventInsertPage;
  let fixture: ComponentFixture<EventInsertPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventInsertPage],
      // standalone component
    }).compileComponents();

    fixture = TestBed.createComponent(EventInsertPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ form initialization เสร็จ
    // หมายเหตุ: test จริงต้อง mock CalendarService
  });

  it('should create', () => {
    // smoke test
    expect(component).toBeTruthy();
  });
});
