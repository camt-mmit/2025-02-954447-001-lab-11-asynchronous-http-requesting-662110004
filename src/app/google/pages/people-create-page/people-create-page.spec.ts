// ไฟล์นี้คือ Unit Test สำหรับ PeopleCreatePage component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture, TestBed: Angular testing utilities

import { PeopleCreatePage } from './people-create-page';
// page component สร้าง Google Contact ใหม่

describe('PeopleCreatePage', () => {
  let component: PeopleCreatePage;
  let fixture: ComponentFixture<PeopleCreatePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleCreatePage]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleCreatePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ component initialize เสร็จ
    // หมายเหตุ: test จริงต้อง mock PeopleService และ Router
  });

  it('should create', () => {
    // smoke test: ตรวจว่า component สร้างได้
    expect(component).toBeTruthy();
  });
});
