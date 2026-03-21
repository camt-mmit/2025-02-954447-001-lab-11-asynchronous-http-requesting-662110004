// ไฟล์นี้คือ Unit Test สำหรับ LoadTrigger component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture: wrapper สำหรับ component ใน test
// TestBed: Angular testing utility

import { LoadTrigger } from './load-trigger';
// component ที่จะทดสอบ (emit "visible" event เมื่อ mount)

describe('LoadTrigger', () => {
  let component: LoadTrigger;
  let fixture: ComponentFixture<LoadTrigger>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadTrigger]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadTrigger);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ ngOnInit เสร็จ (ซึ่งจะ emit visible event)
  });

  it('should create', () => {
    // ตรวจว่า component สร้างได้และ ngOnInit ทำงานโดยไม่ error
    // (LoadTrigger emit visible event ใน ngOnInit ซึ่งจะถูกเรียกที่นี่)
    expect(component).toBeTruthy();
  });
});
