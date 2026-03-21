// ไฟล์นี้คือ Unit Test สำหรับ StarWarsRoot component
// สร้างโดย Angular CLI เป็น boilerplate smoke test

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StarWarsRoot } from './star-wars-root';

describe('StarWarsRoot', () => {
  let component: StarWarsRoot;
  let fixture: ComponentFixture<StarWarsRoot>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StarWarsRoot]
      // standalone component
    })
    .compileComponents();

    fixture = TestBed.createComponent(StarWarsRoot);
    component = fixture.componentInstance;
    await fixture.whenStable();
    // หมายเหตุ: StarWarsRoot provide ModuleActivatedRoute token
    // test จริงต้องการ RouterTestingModule
  });

  it('should create', () => {
    // smoke test: ตรวจว่า layout component สร้างได้
    expect(component).toBeTruthy();
  });
});
