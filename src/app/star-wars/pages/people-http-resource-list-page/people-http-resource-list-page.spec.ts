// ไฟล์นี้คือ Unit Test สำหรับ PeopleHttpResourceListPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeopleHttpResourceListPage } from './people-http-resource-list-page';
// page ที่ใช้ httpResource() ดึงข้อมูล (Angular 17+ API)

describe('PeopleHttpResourceListPage', () => {
  let component: PeopleHttpResourceListPage;
  let fixture: ComponentFixture<PeopleHttpResourceListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleHttpResourceListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleHttpResourceListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง mock HttpClient
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
