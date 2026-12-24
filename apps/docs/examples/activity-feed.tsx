"use client";

import { Button, EmptyState, ToggleGroup } from "owsem-ui/base";
import { ActivityFeed, type ActivityFeedLabels, MentionInput } from "owsem-ui/owsem";
import { useState } from "react";
import { ClientOnly } from "@/components/client-only";
import { ComponentPage, type ExamplePageProps } from "@/components/component-page/component-page";
import { Icon } from "@/components/icons/icon";
import { defineComponent, exampleFile, importPath } from "@/lib/examples";
import type { Lang } from "@/lib/i18n";
import { isDefaultSetup, type TokenSetup } from "@/lib/token-setup";

const TEXT = {
  id: {
    all: "Semua",
    status: "Perubahan status",
    comments: "Komentar",
    filter: "Saring aktivitas",
    moved: "memindahkan",
    commented: "mengomentari",
    assigned: "menugaskan Anda pada",
    mentioned: "menyebut Anda di",
    created: "membuat",
    to: "ke Tinjauan di Toko web",
    inProject: "di Toko web",
    change: "Dikerjakan → Tinjauan",
    markRead: "Tandai sudah dibaca",
    markAll: "Tandai semua sudah dibaca",
    inbox: "Kotak masuk",
    nothing: "Belum ada yang dipilih",
    nothingBody: "Pilih satu pesan untuk membacanya.",
    empty: "Belum ada aktivitas",
    emptyBody: "Perubahan pada tugas akan muncul di sini.",
    note1: "@[Sekar Ayu](sekar) alur checkout siap ditinjau.",
    note2: "Sudah saya coba di ponsel. @[Bima Santoso](bima) tolong cek tombol bayarnya.",
    note3: "Tenggatnya hari Jumat.",
    checkout: "Alur checkout",
    login: "Galat masuk",
    export: "Ekspor CSV",
    retries: "Coba ulang pembayaran",
  },
  en: {
    all: "All",
    status: "Status changes",
    comments: "Comments",
    filter: "Filter the activity",
    moved: "moved",
    commented: "commented on",
    assigned: "assigned you to",
    mentioned: "mentioned you in",
    created: "created",
    to: "to Review in Web shop",
    inProject: "in Web shop",
    change: "In progress → Review",
    markRead: "Mark as read",
    markAll: "Mark all as read",
    inbox: "Inbox",
    nothing: "Nothing selected",
    nothingBody: "Pick a message to read it.",
    empty: "No activity yet",
    emptyBody: "Changes to tasks will show up here.",
    note1: "@[Sekar Ayu](sekar) the checkout flow is ready for review.",
    note2: "Tried it on a phone. @[Bima Santoso](bima) can you check the pay button?",
    note3: "The deadline is Friday.",
    checkout: "Checkout flow",
    login: "Login bug",
    export: "CSV export",
    retries: "Payment retries",
  },
} satisfies Record<Lang, Record<string, string>>;

const LOCALE: Record<Lang, string> = { id: "id-ID", en: "en-US" };
const LABELS: Record<Lang, ActivityFeedLabels | undefined> = {
  id: { unread: "Belum dibaca" },
  en: undefined,
};

type Kind = "status" | "comment" | "assigned";

interface Event {
  id: string;
  kind: Kind;
  who: string;
  task: "checkout" | "login" | "export" | "retries";
  at: number;
  note?: "note1" | "note2" | "note3";
  read?: boolean;
}

const HOUR = 3_600_000;
const DAY = 86_400_000;

/** The team's week, counted back from when the demo first drew. */
function makeEvents(now: number): Event[] {
  return [
    { id: "1", kind: "status", who: "Nadia Kusuma", task: "checkout", at: now - HOUR / 2 },
    {
      id: "2",
      kind: "comment",
      who: "Bima Santoso",
      task: "checkout",
      at: now - 2 * HOUR,
      note: "note1",
    },
    { id: "3", kind: "assigned", who: "Sekar Ayu", task: "login", at: now - DAY, read: true },
    {
      id: "4",
      kind: "comment",
      who: "Nadia Kusuma",
      task: "export",
      at: now - DAY - HOUR,
      note: "note2",
      read: true,
    },
    {
      id: "5",
      kind: "status",
      who: "Tomas Herlambang",
      task: "retries",
      at: now - 3 * DAY,
      read: true,
    },
    {
      id: "6",
      kind: "comment",
      who: "Ilham Fauzi",
      task: "login",
      at: now - 12 * DAY,
      note: "note3",
      read: true,
    },
  ];
}

function useEvents() {
  const [events, setEvents] = useState(() => makeEvents(Date.now()));
  const read = (id?: string) =>
    setEvents((all) =>
      all.map((e) => (id === undefined || e.id === id ? { ...e, read: true } : e)),
    );
  return { events, read };
}

function sentence(event: Event, lang: Lang) {
  const t = TEXT[lang];
  const verb = { status: t.moved, comment: t.commented, assigned: t.assigned }[event.kind];
  return (
    <>
      <strong>{event.who}</strong> {verb} <strong>{t[event.task]}</strong>{" "}
      {event.kind === "status" ? t.to : t.inProject}
    </>
  );
}

function excerpt(event: Event, lang: Lang) {
  if (event.kind === "status") return TEXT[lang].change;
  return event.note ? <MentionInput.Text value={TEXT[lang][event.note]} /> : null;
}

function Row({ event, lang }: { event: Event; lang: Lang }) {
  const more = excerpt(event, lang);
  return (
    <ActivityFeed.Item unread={!event.read}>
      <ActivityFeed.Avatar name={event.who} />
      <ActivityFeed.Content>
        {sentence(event, lang)}
        {more ? <ActivityFeed.Excerpt>{more}</ActivityFeed.Excerpt> : null}
      </ActivityFeed.Content>
      <ActivityFeed.Time date={event.at} />
    </ActivityFeed.Item>
  );
}

function Default({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events } = useEvents();
  const [filter, setFilter] = useState("all");
  const shown = filter === "all" ? events : events.filter((e) => e.kind === filter);
  return (
    <div className="demo-activity">
      <ToggleGroup.Root
        aria-label={t.filter}
        size="sm"
        value={[filter]}
        onValueChange={(next) => setFilter(next[0] ?? filter)}
      >
        <ToggleGroup.Item value="all">{t.all}</ToggleGroup.Item>
        <ToggleGroup.Item value="status">{t.status}</ToggleGroup.Item>
        <ToggleGroup.Item value="comment">{t.comments}</ToggleGroup.Item>
      </ToggleGroup.Root>
      <ActivityFeed.Root
        items={shown}
        renderItem={(event) => <Row event={event} lang={lang} />}
        locale={LOCALE[lang]}
        labels={LABELS[lang]}
      />
    </div>
  );
}

function Notifications({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, read } = useEvents();
  return (
    <div className="demo-activity">
      <Button
        variant="ghost"
        size="sm"
        className="demo-activity-all"
        disabled={events.every((e) => e.read)}
        // Stays focused once there is nothing left to mark.
        focusableWhenDisabled
        onClick={() => read()}
      >
        {t.markAll}
      </Button>
      <ActivityFeed.Root
        items={events}
        locale={LOCALE[lang]}
        labels={LABELS[lang]}
        renderItem={(event) => (
          <ActivityFeed.Item unread={!event.read}>
            <ActivityFeed.Avatar name={event.who} />
            <ActivityFeed.Content>
              <ActivityFeed.Link render={<button type="button" />} onClick={() => read(event.id)}>
                {sentence(event, lang)}
              </ActivityFeed.Link>
            </ActivityFeed.Content>
            <ActivityFeed.Time date={event.at} />
            {event.read ? null : (
              <ActivityFeed.ItemActions>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t.markRead}
                  onClick={(click) => {
                    // The button goes once read: the row keeps the focus.
                    click.currentTarget
                      .closest("li")
                      ?.querySelector<HTMLElement>('[data-slot="activity-feed-link"]')
                      ?.focus();
                    read(event.id);
                  }}
                >
                  <Icon name="check" />
                </Button>
              </ActivityFeed.ItemActions>
            )}
          </ActivityFeed.Item>
        )}
      />
    </div>
  );
}

function Inbox({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const { events, read } = useEvents();
  const [picked, setPicked] = useState<string | null>(null);
  const messages = events.filter((e) => e.kind !== "status");
  const open = messages.find((e) => e.id === picked);
  return (
    <div className="demo-activity demo-activity-inbox">
      <ActivityFeed.Root
        aria-label={t.inbox}
        items={messages}
        groupBy={false}
        density="compact"
        locale={LOCALE[lang]}
        labels={LABELS[lang]}
        renderItem={(event) => (
          <ActivityFeed.Item unread={!event.read} selected={event.id === picked}>
            <ActivityFeed.Avatar name={event.who} />
            <ActivityFeed.Content>
              <ActivityFeed.Link
                render={<button type="button" />}
                onClick={() => {
                  setPicked(event.id);
                  read(event.id);
                }}
              >
                {sentence(event, lang)}
              </ActivityFeed.Link>
            </ActivityFeed.Content>
            <ActivityFeed.Time date={event.at} />
          </ActivityFeed.Item>
        )}
      />
      <div className="demo-activity-detail">
        {open ? (
          <>
            <p>{sentence(open, lang)}</p>
            {excerpt(open, lang)}
          </>
        ) : (
          <EmptyState.Root size="sm">
            <EmptyState.Title>{t.nothing}</EmptyState.Title>
            <EmptyState.Description>{t.nothingBody}</EmptyState.Description>
          </EmptyState.Root>
        )}
      </div>
    </div>
  );
}

function Compact({ lang }: { lang: Lang }) {
  const { events } = useEvents();
  return (
    <div className="demo-activity demo-activity-side">
      <ActivityFeed.Root
        items={events.slice(0, 5)}
        density="compact"
        locale={LOCALE[lang]}
        labels={LABELS[lang]}
        renderItem={(event) => (
          <ActivityFeed.Item unread={!event.read}>
            <ActivityFeed.Avatar name={event.who} />
            <ActivityFeed.Content>{sentence(event, lang)}</ActivityFeed.Content>
            <ActivityFeed.Time date={event.at} />
          </ActivityFeed.Item>
        )}
      />
    </div>
  );
}

function Empty({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  return (
    <div className="demo-activity">
      <ActivityFeed.Root
        items={[]}
        empty={
          <EmptyState.Root>
            <EmptyState.Title>{t.empty}</EmptyState.Title>
            <EmptyState.Description>{t.emptyBody}</EmptyState.Description>
          </EmptyState.Root>
        }
      />
    </div>
  );
}

/** At rest, on fixed dates, so the sheet draws the same every time. */
function Specimen({ lang }: { lang: Lang }) {
  const now = Date.parse("2026-12-25T12:00:00Z");
  const events = makeEvents(now).slice(0, 2);
  return (
    <div className="demo-activity">
      <ActivityFeed.Root
        items={events}
        now={now}
        timeZone="UTC"
        locale={LOCALE[lang]}
        labels={LABELS[lang]}
        renderItem={(event) => <Row event={event} lang={lang} />}
      />
    </div>
  );
}

/** Any other setup comes from the owsem CLI, which copies the component into the project. */
const importLine = (setup: TokenSetup, names = "ActivityFeed") =>
  `import { ${names} } from "${
    isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/activity-feed"
  }";`;
const from = (setup: TokenSetup, name: "button" | "empty-state" | "toggle-group", names: string) =>
  `import { ${names} } from "${importPath(setup, name)}";`;
const props = (lang: Lang) =>
  lang === "en" ? [] : ['  locale="id-ID"', '  labels={{ unread: "Belum dibaca" }}'];
const inline = (lang: Lang) =>
  lang === "en" ? "" : ' locale="id-ID" labels={{ unread: "Belum dibaca" }}';

/** The samples' data, under the name each one reads it by. */
const SAMPLE: Record<Lang, { what: string; note: string }> = {
  id: { what: "mengomentari Alur checkout", note: "Siap ditinjau." },
  en: { what: "commented on Checkout flow", note: "Ready for review." },
};
const dataCode = (name: string, lang: Lang) => [
  `const ${name} = [`,
  `  { id: "1", kind: "comment", who: "Bima Santoso", what: "${SAMPLE[lang].what}",`,
  `    note: "${SAMPLE[lang].note}", at: "2026-12-25T09:00:00Z", read: false },`,
  "];",
  "",
];

const ITEM_CODE = [
  "const item = (event: (typeof events)[number]) => (",
  "  <ActivityFeed.Item unread={!event.read}>",
  "    <ActivityFeed.Avatar name={event.who} />",
  "    <ActivityFeed.Content>",
  "      {event.who} {event.what}",
  "      {event.note && <ActivityFeed.Excerpt>{event.note}</ActivityFeed.Excerpt>}",
  "    </ActivityFeed.Content>",
  "    <ActivityFeed.Time date={event.at} />",
  "  </ActivityFeed.Item>",
  ");",
];

export const activityFeedDefinition = defineComponent({
  item: "activity-feed",
  imports: ["ActivityFeed"],
  examples: [
    {
      id: "default",
      title: { id: "Dasar", en: "Default" },
      description: {
        id: "Halaman aktivitas per hari, disaring dengan Toggle Group: semua, perubahan status, atau komentar.",
        en: "An activity page by day, filtered with a Toggle Group: all, status changes, or comments.",
      },
      uses: ["ActivityFeed", "ToggleGroup"],
      demo: (lang) => (
        <ClientOnly>
          <Default lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Activity",
            [
              from(setup, "toggle-group", "ToggleGroup"),
              importLine(setup),
              'import { useState } from "react";',
            ],
            [
              `<ToggleGroup.Root aria-label="${t.filter}" value={[filter]} onValueChange={(v) => setFilter(v[0] ?? filter)}>`,
              `  <ToggleGroup.Item value="all">${t.all}</ToggleGroup.Item>`,
              `  <ToggleGroup.Item value="status">${t.status}</ToggleGroup.Item>`,
              `  <ToggleGroup.Item value="comment">${t.comments}</ToggleGroup.Item>`,
              "</ToggleGroup.Root>",
              "<ActivityFeed.Root",
              '  items={events.filter((e) => filter === "all" || e.kind === filter)}',
              "  renderItem={item}",
              ...props(lang),
              "/>",
            ],
            ['  const [filter, setFilter] = useState("all");'],
            [...dataCode("events", lang), ...ITEM_CODE],
          ),
        ];
      },
    },
    {
      id: "notifications",
      title: { id: "Notifikasi", en: "Notifications" },
      description: {
        id: "Titik untuk yang belum dibaca; baris dan aksinya menandai sudah dibaca, satu atau semuanya.",
        en: "A dot on the unread; the row and its action mark it read, one or all.",
      },
      uses: ["ActivityFeed", "Button"],
      demo: (lang) => (
        <ClientOnly>
          <Notifications lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Notifications",
            [
              from(setup, "button", "Button"),
              importLine(setup),
              'import { useState } from "react";',
            ],
            [
              `<Button variant="ghost" disabled={events.every((e) => e.read)} focusableWhenDisabled onClick={() => read()}>`,
              `  ${t.markAll}`,
              "</Button>",
              "<ActivityFeed.Root",
              "  items={events}",
              ...props(lang),
              "  renderItem={(event) => (",
              "    <ActivityFeed.Item unread={!event.read}>",
              "      <ActivityFeed.Avatar name={event.who} />",
              "      <ActivityFeed.Content>",
              '        <ActivityFeed.Link render={<button type="button" />} onClick={() => read(event.id)}>',
              "          {event.who} {event.what}",
              "        </ActivityFeed.Link>",
              "      </ActivityFeed.Content>",
              "      <ActivityFeed.Time date={event.at} />",
              "      {event.read ? null : (",
              "        <ActivityFeed.ItemActions>",
              "          <Button",
              '            variant="ghost"',
              '            size="sm"',
              "            onClick={(click) => {",
              "              // The button goes once read: the row keeps the focus.",
              '              click.currentTarget.closest("li")?.querySelector("button")?.focus();',
              "              read(event.id);",
              "            }}",
              "          >",
              `            ${t.markRead}`,
              "          </Button>",
              "        </ActivityFeed.ItemActions>",
              "      )}",
              "    </ActivityFeed.Item>",
              "  )}",
              "/>",
            ],
            [
              "  const [events, setEvents] = useState(initial);",
              "  const read = (id?: string) =>",
              "    setEvents((all) => all.map((e) => (!id || e.id === id ? { ...e, read: true } : e)));",
            ],
            dataCode("initial", lang),
          ),
        ];
      },
    },
    {
      id: "inbox",
      title: { id: "Kotak masuk", en: "Inbox" },
      description: {
        id: "Daftar di samping panel detail; Empty State selama belum ada yang dipilih, dan sebutan digambar oleh MentionInput.Text.",
        en: "A list beside a detail pane; an Empty State while nothing is picked, and mentions drawn by MentionInput.Text.",
      },
      uses: ["ActivityFeed", "EmptyState"],
      demo: (lang) => (
        <ClientOnly>
          <Inbox lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "Inbox",
            [
              from(setup, "empty-state", "EmptyState"),
              importLine(setup, "ActivityFeed"),
              `import { MentionInput } from "${isDefaultSetup(setup) ? "owsem-ui/owsem" : "@/components/owsem/mention-input"}";`,
              'import { useState } from "react";',
            ],
            [
              "<ActivityFeed.Root",
              `  aria-label="${t.inbox}"`,
              "  items={messages}",
              "  groupBy={false}",
              '  density="compact"',
              ...props(lang),
              "  renderItem={(event) => (",
              "    <ActivityFeed.Item unread={!event.read} selected={event.id === picked}>",
              "      <ActivityFeed.Avatar name={event.who} />",
              "      <ActivityFeed.Content>",
              '        <ActivityFeed.Link render={<button type="button" />} onClick={() => setPicked(event.id)}>',
              "          {event.who} {event.what}",
              "        </ActivityFeed.Link>",
              "      </ActivityFeed.Content>",
              "      <ActivityFeed.Time date={event.at} />",
              "    </ActivityFeed.Item>",
              "  )}",
              "/>",
              "{open ? (",
              "  <MentionInput.Text value={open.note} />",
              ") : (",
              '  <EmptyState.Root size="sm">',
              `    <EmptyState.Title>${t.nothing}</EmptyState.Title>`,
              `    <EmptyState.Description>${t.nothingBody}</EmptyState.Description>`,
              "  </EmptyState.Root>",
              ")}",
            ],
            [
              "  const [picked, setPicked] = useState<string | null>(null);",
              "  const open = messages.find((e) => e.id === picked);",
            ],
            dataCode("messages", lang),
          ),
        ];
      },
    },
    {
      id: "compact",
      title: { id: "Ringkas", en: "Compact" },
      description: {
        id: "density compact untuk panel samping: avatar 24px, jarak lebih rapat, waktu sangat pendek.",
        en: "density compact for a side panel: 24px avatars, tighter space, the shortest times.",
      },
      uses: ["ActivityFeed"],
      demo: (lang) => (
        <ClientOnly>
          <Compact lang={lang} />
        </ClientOnly>
      ),
      code: (setup, lang) => [
        exampleFile(
          "SidePanel",
          [importLine(setup)],
          [
            `<ActivityFeed.Root items={events} renderItem={item} density="compact"${inline(lang)} />`,
          ],
          [],
          [...dataCode("events", lang), ...ITEM_CODE],
        ),
      ],
    },
    {
      id: "empty",
      title: { id: "Kosong", en: "Empty" },
      description: {
        id: "empty tampil sebagai ganti daftar saat tidak ada item.",
        en: "empty shows in place of the list when there are no items.",
      },
      uses: ["ActivityFeed", "EmptyState"],
      demo: (lang) => <Empty lang={lang} />,
      code: (setup, lang) => {
        const t = TEXT[lang];
        return [
          exampleFile(
            "NoActivity",
            [from(setup, "empty-state", "EmptyState"), importLine(setup)],
            [
              "<ActivityFeed.Root",
              "  items={[]}",
              "  empty={",
              "    <EmptyState.Root>",
              `      <EmptyState.Title>${t.empty}</EmptyState.Title>`,
              `      <EmptyState.Description>${t.emptyBody}</EmptyState.Description>`,
              "    </EmptyState.Root>",
              "  }",
              "/>",
            ],
          ),
        ];
      },
    },
  ],
  anatomy: {
    specimen: (lang) => <Specimen lang={lang} />,
  },
  parts: [
    {
      name: "Root",
      selector: ".ow-activity-feed",
      note: {
        id: "Mengelompokkan item per hari dan membagikan locale, waktu, dan kepadatan.",
        en: "Groups the items by day and shares the locale, the time, and the density.",
      },
    },
    {
      name: "GroupLabel",
      selector: ".ow-activity-feed__group-label",
      note: {
        id: "Judul hari, h3 yang redup.",
        en: "The day's heading, a muted h3.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
    {
      name: "Item",
      selector: ".ow-activity-feed__item",
      note: {
        id: "Satu kejadian, li; titik bila belum dibaca, tint saat hover atau terpilih.",
        en: "One thing that happened, an li; a dot when unread, a tint on hover or when selected.",
      },
    },
    {
      name: "Avatar",
      // The second item's: from the first, the leader would cross the day's label.
      selector: ".ow-activity-feed__item:nth-child(2) .ow-activity-feed__avatar",
      note: {
        id: "Avatar pelakunya, inisial dari name. Hiasan: kalimatnya sudah menyebut nama.",
        en: "The actor's Avatar, initials from name. Decoration: the sentence names them.",
      },
    },
    {
      name: "Content",
      selector: ".ow-activity-feed__content",
      note: { id: "Kalimatnya.", en: "The sentence." },
    },
    {
      name: "Excerpt",
      selector: ".ow-activity-feed__excerpt",
      note: {
        id: "Komentar atau perubahan, di atas tint datar.",
        en: "A comment or a change, on a flat tint.",
      },
    },
    {
      name: "Time",
      selector: ".ow-activity-feed__time",
      note: {
        id: "Relative Time, dibaca terhadap now dan locale milik Root.",
        en: "A Relative Time, read against the Root's now and locale.",
      },
      tokens: { "--ow-muted": "--_muted" },
    },
  ],
});

export default function ActivityFeedPage(props: ExamplePageProps) {
  return <ComponentPage definition={activityFeedDefinition} {...props} />;
}
