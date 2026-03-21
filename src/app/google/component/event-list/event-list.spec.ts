// ไฟล์นี้คือ Unit Test สำหรับ EventsList component
// สร้างโดย Angular CLI (ng generate component) เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture: wrapper สำหรับ component ใน test environment
//   ให้ access ถึง component instance, DOM element, และ change detection
// TestBed: Angular testing utility สำหรับ configure และสร้าง test module

import { EventList } from './event-list';
// import EventsList component ที่จะทดสอบ
// หมายเหตุ: class name คือ EventsList แต่ import ชื่อ EventList (อาจเป็น generated name จาก CLI)

describe('EventList', () => {
  // describe block: grouping tests ที่เกี่ยวกับ EventList component

  let component: EventList;
  // instance ของ component ที่สร้างขึ้น (เพื่อ test methods และ properties)

  let fixture: ComponentFixture<EventList>;
  // fixture = wrapper ที่ให้ access ถึง component + DOM

  beforeEach(async () => {
    // beforeEach: ทำงานก่อน test case ทุกตัว (setup)
    // async: ต้องรอ async operations เช่น compileComponents()

    await TestBed.configureTestingModule({
      imports: [EventList]
      // import EventList เป็น standalone component (ไม่ต้องมี declarations)
      // Angular 17+ standalone component ใช้ imports แทน declarations
    })
    .compileComponents();
    // compileComponents(): compile templates และ styles (async)
    // จำเป็นถ้าใช้ templateUrl หรือ styleUrl (ไม่ใช่ inline)

    fixture = TestBed.createComponent(EventList);
    // สร้าง component instance พร้อม fixture wrapper

    component = fixture.componentInstance;
    // ดึง component instance จาก fixture

    await fixture.whenStable();
    // รอให้ async operations เสร็จสิ้น (เช่น HTTP calls, timers)
  });

  it('should create', () => {
    // test case: ตรวจสอบว่า component สร้างได้สำเร็จ (smoke test)

    expect(component).toBeTruthy();
    // expect: assert ว่า component ไม่ใช่ null/undefined/falsy
    // ถ้า component สร้างไม่ได้ (error) test จะ fail ที่นี่
  });
});
