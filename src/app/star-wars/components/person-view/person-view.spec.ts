// ไฟล์นี้คือ Unit Test สำหรับ PersonView component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PersonView } from './person-view';
// dumb component แสดงรายละเอียดของ SWAPI Person
// ใช้ 3 วิธีดึงข้อมูล homeworld และ films

describe('PersonView', () => {
  let component: PersonView;
  let fixture: ComponentFixture<PersonView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonView]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonView);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง mock HttpClient, inject ActivatedRoute สำหรับ ModuleActivatedRoute
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
