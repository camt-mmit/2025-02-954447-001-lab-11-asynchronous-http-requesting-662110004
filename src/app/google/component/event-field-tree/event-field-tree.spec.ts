// ไฟล์นี้คือ Unit Test สำหรับ EventFieldTree component
// สร้างโดย Angular CLI เป็น boilerplate test (smoke test เท่านั้น)

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture: wrapper สำหรับ component instance ใน test
// TestBed: Angular testing module สำหรับ setup และ create components

import { EventFieldTree } from './event-field-tree';
// import component ที่จะทดสอบ

describe('EventFieldTree', () => {
  // grouping tests ทั้งหมดสำหรับ EventFieldTree

  let component: EventFieldTree;
  // component instance สำหรับ test

  let fixture: ComponentFixture<EventFieldTree>;
  // fixture: ให้ access ถึง component, DOM, change detection

  beforeEach(async () => {
    // setup ก่อนทุก test case

    await TestBed.configureTestingModule({
      imports: [EventFieldTree]
      // standalone component ต้อง import แทน declare
    })
    .compileComponents();
    // compile template (จำเป็นเพราะใช้ templateUrl)

    fixture = TestBed.createComponent(EventFieldTree);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอให้ async operations เสร็จ
  });

  it('should create', () => {
    // smoke test: ตรวจว่า component สร้างได้โดยไม่ error
    expect(component).toBeTruthy();
  });
});
