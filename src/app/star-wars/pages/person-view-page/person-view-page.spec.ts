// ไฟล์นี้คือ Unit Test สำหรับ PersonViewPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PersonViewPage } from './person-view-page';
// page แสดงรายละเอียดของ SWAPI Person

describe('PersonViewPage', () => {
  let component: PersonViewPage;
  let fixture: ComponentFixture<PersonViewPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PersonViewPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonViewPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง mock id input และ HttpClient
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
