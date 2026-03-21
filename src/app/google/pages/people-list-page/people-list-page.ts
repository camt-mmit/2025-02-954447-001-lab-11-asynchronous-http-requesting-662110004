// ไฟล์นี้คือ Page component สำหรับแสดงรายชื่อ Google Contacts
// มี search แบบ client-side filtering (ไม่ใช่ API search)

import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
// signal: reactive state สำหรับ search query
// computed: กรอง contacts ตาม search query

import { RouterLink } from '@angular/router';
import { PeopleService } from '../../services/people.service';
// Google People API service

import { Person } from '../../types/google/people';
// TypeScript type ของ Google Contact

import { ConnectionsListOptions } from '../../types/google/people/connections';
// Options interface สำหรับ People API request

const defaultOptions: ConnectionsListOptions = {
  // Options สำหรับโหลด contacts ครั้งแรก
  personFields: ['names', 'emailAddresses', 'phoneNumbers', 'photos'],
  // ดึงเฉพาะ fields ที่ต้องการ (ประหยัด bandwidth)
  pageSize: 1000,
  // โหลดสูงสุด 1000 contacts ในครั้งเดียว (เพราะทำ client-side filtering)
  sortOrder: 'FIRST_NAME_ASCENDING',
  // เรียงตามชื่อ A-Z
};

@Component({
  selector: 'app-people-list-page',
  imports: [RouterLink],
  templateUrl: './people-list-page.html',
  styleUrl: './people-list-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class PeopleListPage {

  private readonly service = inject(PeopleService);

  protected readonly searchQuery = signal('');
  // reactive signal เก็บ search text ปัจจุบัน
  // เปลี่ยนเมื่อ user พิมพ์ใน search input

  protected readonly resource = this.service.connectionsResource(() => defaultOptions);
  // rxResource ที่โหลด contacts ครั้งเดียว (options ไม่เปลี่ยน)

  protected readonly filteredConnections = computed(() => {
    // computed signal กรอง contacts ตาม searchQuery
    // re-compute อัตโนมัติเมื่อ searchQuery() เปลี่ยน

    const q = this.searchQuery().toLowerCase().trim();
    // normalize search query: lowercase + trim whitespace

    const connections = this.resource.value()?.connections ?? [];
    // ดึง contacts array ([] ถ้ายังไม่โหลดหรือไม่มีข้อมูล)

    if (!q) return connections;
    // ถ้า search ว่าง return ทั้งหมด ไม่ต้อง filter

    return connections.filter((person) => {
      // กรอง person ที่ match กับ search query

      const name = person.names?.[0]?.displayName?.toLowerCase() ?? '';
      // ชื่อ display เช่น "John Doe" (lowercase)

      const emails = person.emailAddresses?.map((e) => e.value.toLowerCase()) ?? [];
      // array ของ email addresses (lowercase)

      const phones = person.phoneNumbers?.map((p) => p.value.toLowerCase()) ?? [];
      // array ของ phone numbers

      return (
        name.includes(q) ||
        // ชื่อมี query หรือ...
        emails.some((e) => e.includes(q)) ||
        // มี email ที่มี query หรือ...
        phones.some((p) => p.includes(q))
        // มี phone ที่มี query
      );
    });
  });

  protected onSearch(event: Event): void {
    // อัปเดต searchQuery signal เมื่อ user พิมพ์ใน input
    this.searchQuery.set((event.target as HTMLInputElement).value);
    // (event.target as HTMLInputElement).value = ค่าใน input element
  }

  protected clearSearch(): void {
    this.searchQuery.set('');
    // reset search query เป็น string ว่าง
  }

  protected getPhoto(person: Person): string | null {
    // ดึง URL รูปโปรไฟล์ของ contact (รูปแรก)
    return person.photos?.[0]?.url ?? null;
    // ?. optional chaining: return null ถ้าไม่มี photos
  }

  protected getDisplayName(person: Person): string {
    // ดึงชื่อแสดงผล (displayName ของ contact แรก)
    return person.names?.[0]?.displayName ?? '[No Name]';
    // fallback เป็น "[No Name]" ถ้าไม่มีชื่อ
  }
}
