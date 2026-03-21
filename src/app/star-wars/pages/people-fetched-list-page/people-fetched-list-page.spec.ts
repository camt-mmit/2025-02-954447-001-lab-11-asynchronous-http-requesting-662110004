// ไฟล์นี้คือ Unit Test สำหรับ PeopleFetchedListPage component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PeopleFetchedListPage } from './people-fetched-list-page';
// page ที่ใช้ browser fetch() API (ไม่ใช่ HttpClient) สำหรับดึงข้อมูล

describe('PeopleFetchedListPage', () => {
  let component: PeopleFetchedListPage;
  let fixture: ComponentFixture<PeopleFetchedListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PeopleFetchedListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeopleFetchedListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
