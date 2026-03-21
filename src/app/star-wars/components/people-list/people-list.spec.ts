// ไฟล์นี้คือ Unit Test สำหรับ PeopleList component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeopleList } from './people-list';
// dumb component แสดง list ของ SWAPI People

describe('PeopleList', () => {
  let component: PeopleList;
  let fixture: ComponentFixture<PeopleList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // test จริงต้อง set data input ก่อน detectChanges
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
