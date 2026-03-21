// ไฟล์นี้คือ Unit Test สำหรับ PeopleListPage component (Star Wars module)
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeopleListPage } from './people-list-page';
// page แสดง SWAPI People list พร้อม search และ pagination

describe('PeopleListPage', () => {
  let component: PeopleListPage;
  let fixture: ComponentFixture<PeopleListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง mock HttpClient และ Router
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
