// ไฟล์นี้คือ Unit Test สำหรับ PeopleListPage component
// สร้างโดย Angular CLI เป็น boilerplate test

import { ComponentFixture, TestBed } from '@angular/core/testing';
// ComponentFixture, TestBed: Angular testing utilities

import { PeopleListPage } from './people-list-page';
// page component แสดงรายชื่อ Google Contacts

describe('PeopleListPage', () => {
  let component: PeopleListPage;
  let fixture: ComponentFixture<PeopleListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleListPage]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // รอ connectionsResource โหลด contacts เสร็จ
    // หมายเหตุ: test จริงต้อง mock PeopleService
  });

  it('should create', () => {
    // smoke test
    expect(component).toBeTruthy();
  });
});
