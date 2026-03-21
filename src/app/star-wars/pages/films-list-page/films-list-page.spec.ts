// ไฟล์นี้คือ Unit Test สำหรับ FilmsListPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilmsListPage } from './films-list-page';
// page แสดง SWAPI Films list พร้อม search และ pagination

describe('FilmsListPage', () => {
  let component: FilmsListPage;
  let fixture: ComponentFixture<FilmsListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilmsListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FilmsListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
