// ไฟล์นี้คือ Unit Test สำหรับ EventListPage component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture, TestBed: Angular testing utilities

import { EventListPage } from './event-list-page';
// page component แสดง Calendar events list

describe('EventListPage', () => {
  let component: EventListPage;
  let fixture: ComponentFixture<EventListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventListPage],
      // standalone component
    }).compileComponents();

    fixture = TestBed.createComponent(EventListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ resource โหลด events เสร็จ
    // หมายเหตุ: test จริงต้อง mock CalendarService และ OauthClient
  });

  it('should create', () => {
    // smoke test
    expect(component).toBeTruthy();
  });
});
