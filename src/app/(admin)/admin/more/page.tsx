'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

import { PageHeader } from '@/components/shell/AppShell';
import { overflowGroups } from '@/components/shell/nav-config';
import { Card } from '@/components/ui/primitives';

/** Mobile overflow for the admin shell. */
export default function AdminMorePage() {
  return (
    <>
      <PageHeader title="More" />
      <div className="flex flex-col gap-4">
        {overflowGroups(true).map((group) => (
          <Card key={group.section} className="p-0">
            <p className="px-5 pt-4 text-caption font-semibold uppercase tracking-wide text-muted">
              {group.section}
            </p>
            <ul className="flex flex-col divide-y divide-hairline">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-[56px] items-center gap-3 px-5 py-3 hover:bg-sunken"
                  >
                    <item.icon
                      aria-hidden
                      strokeWidth={1.75}
                      className="h-5 w-5 shrink-0 text-action"
                    />
                    <span className="flex-1 text-body-1 text-body">{item.label}</span>
                    <ChevronRight aria-hidden strokeWidth={1.75} className="h-4 w-4 text-subtle" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </>
  );
}
