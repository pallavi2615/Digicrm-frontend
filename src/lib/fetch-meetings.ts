import { apiFetch } from "@/lib/api";

// The meetings endpoint is paginated and stores scheduled_at as UTC.
export async function fetchMeetings<T extends {id: number; scheduled_at: string}>(): Promise<T[]> {
  const rows = new Map<number, T>();
  const limit = 500;
  for (let skip = 0; ; skip += limit) {
    const batch = await apiFetch<T[]>(`/api/v1/meetings?skip=${skip}&limit=${limit}`);
    const before = rows.size;
    for (const meeting of batch) {
      const date = meeting.scheduled_at;
      rows.set(meeting.id, /(Z|[+-]\d\d:\d\d)$/i.test(date) ? meeting : {...meeting, scheduled_at: date + "Z"});
    }
    if (batch.length < limit || rows.size === before) break;
  }
  return Array.from(rows.values());
}
