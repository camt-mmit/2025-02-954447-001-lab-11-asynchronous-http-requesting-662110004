// ไฟล์นี้คือ Unit Test สำหรับ App (root) component
// สร้างโดย Angular CLI — มี 2 test cases

import { TestBed } from '@angular/core/testing';
// TestBed: Angular testing module สำหรับ configure test environment

import { App } from './app';
// root component ของ Angular application

describe('App', () => {
  // grouping tests สำหรับ root App component

  beforeEach(async () => {
    // setup ก่อนทุก test case
    await TestBed.configureTestingModule({
      imports: [App],
      // standalone root component
    }).compileComponents();
    // compile template สำหรับ test
  });

  it('should create the app', () => {
    // test 1: smoke test ตรวจว่า App component สร้างได้
    const fixture = TestBed.createComponent(App);
    // สร้าง component instance ใหม่ทุกครั้ง (ไม่ share state)

    const app = fixture.componentInstance;
    // ดึง component instance

    expect(app).toBeTruthy();
    // ตรวจว่า component ไม่ใช่ null/undefined
  });

  it('should render title', async () => {
    // test 2: ตรวจว่า <h1> ใน template แสดงข้อความ "Hello, week-11"
    const fixture = TestBed.createComponent(App);

    await fixture.whenStable();
    // รอ async operations (เช่น resource loading) เสร็จก่อน query DOM

    const compiled = fixture.nativeElement as HTMLElement;
    // ดึง DOM element จริงจาก fixture

    expect(compiled.querySelector('h1')?.textContent).toContain('Hello, week-11');
    // querySelector('h1'): ค้นหา <h1> element ใน template
    // ?.: optional chaining ป้องกัน null error ถ้าไม่มี <h1>
    // .textContent: เนื้อหาข้อความใน <h1>
    // .toContain('Hello, week-11'): ตรวจว่า text มีประโยคนี้
    // หมายเหตุ: ถ้า App component เปลี่ยน title หรือ template test นี้จะ fail
  });
});
