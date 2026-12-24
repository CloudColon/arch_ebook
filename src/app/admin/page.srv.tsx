import type { Metadata } from "next";
import Link from "next/link";
import { book, formatINR } from "@/content/book";
import { Wordmark } from "@/components/nav";
import { isAdmin } from "@/server/admin";
import { offerState } from "@/server/offer";
import { listOrders, type Order } from "@/server/orders";

// The owner's view of the store: buyers, orders and every PDF download, read straight from D1.
// Behind the admin password (src/server/admin.ts); there is no JSON API behind it to secure separately.

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TABS = [
  { id: "buyers", label: "Buyers" },
  { id: "orders", label: "Orders" },
  { id: "downloads", label: "Downloads" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const ist = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";
const FILE_LABEL = { book: "Book", bonus: "Bonus gift" } as const;

export default async function AdminPage(props: { searchParams: Promise<{ e?: string; tab?: string }> }) {
  const { e, tab } = await props.searchParams;
  if (!(await isAdmin())) return <Login failed={e === "1"} />;

  const [orders, offer] = await Promise.all([listOrders(), offerState({ fresh: true })]);
  const view: Tab = TABS.some((t) => t.id === tab) ? (tab as Tab) : "buyers";
  const paid = orders.filter((o) => o.status === "paid");
  const downloads = orders
    .flatMap((o) => (o.downloads ?? []).map((d) => ({ ...d, order: o })))
    .sort((a, b) => b.at.localeCompare(a.at));
  const sold = offer.seats - (offer.left ?? 0);

  const stats = [
    { label: "Offer seats sold", value: `${sold} / ${offer.seats}`, line: offer.active ? `${offer.left} left at ${formatINR(book.offerPricePaise)}` : `Offer over, now ${formatINR(book.mrpPaise)}` },
    { label: "Paid orders", value: String(paid.length), line: `${orders.length - paid.length} pending or failed` },
    { label: "Revenue", value: formatINR(paid.reduce((s, o) => s + o.amountPaise, 0)), line: "Paid orders, GST included" },
    { label: "Downloads", value: String(downloads.length), line: `${downloads.filter((d) => d.file === "book").length} book, ${downloads.filter((d) => d.file === "bonus").length} bonus` },
  ];

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink pb-5">
        <div className="flex items-baseline gap-4">
          <Wordmark />
          <span className="annot">Admin</span>
        </div>
        <form action="/api/admin/logout" method="post">
          <button type="submit" className="text-sm text-ink-2 underline underline-offset-4 hover:text-ink">
            Sign out
          </button>
        </form>
      </header>

      <dl className="mt-8 grid grid-cols-2 border border-accent bg-sheet lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`p-5 ${i % 2 ? "" : "border-r"} ${i < 2 ? "border-b lg:border-b-0" : ""} border-accent lg:border-r lg:last:border-r-0`}>
            <dt className="annot">{s.label}</dt>
            <dd className="display mt-2 text-3xl md:text-4xl">{s.value}</dd>
            <dd className="mt-1 text-sm text-ink-2">{s.line}</dd>
          </div>
        ))}
      </dl>

      <nav className="mt-10 flex gap-6 border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin?tab=${t.id}`}
            className={`-mb-px border-b-2 pb-2.5 text-sm font-semibold ${view === t.id ? "border-accent text-accent" : "border-transparent text-ink-2 hover:text-ink"}`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 overflow-x-auto">
        {view === "buyers" && <Buyers orders={orders} />}
        {view === "orders" && <Orders orders={orders} />}
        {view === "downloads" && <Downloads rows={downloads} />}
      </div>
    </div>
  );
}

function Login({ failed }: { failed: boolean }) {
  return (
    <div className="mx-auto max-w-[420px] px-4 py-24">
      <Wordmark />
      <h1 className="display mt-8 text-4xl">Admin</h1>
      <form action="/api/admin/login" method="post" className="mt-8 grid gap-5">
        <div>
          <label htmlFor="password" className="field-label">
            Password
          </label>
          <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="field" aria-invalid={failed} />
          {failed && (
            <p role="alert" className="field-error">
              That password is not right.
            </p>
          )}
        </div>
        <button type="submit" className="btn btn-solid justify-self-start">
          Sign in
        </button>
      </form>
    </div>
  );
}

const th = "border-b border-ink px-3 py-2.5 text-left font-mono text-[0.7rem] font-medium uppercase tracking-[0.1em] text-ink-2 whitespace-nowrap";
const td = "border-b border-line px-3 py-3 align-top";

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-line bg-sheet px-6 py-12 text-center text-ink-2">{children}</p>;
}

function Status({ s }: { s: Order["status"] }) {
  const tone = s === "paid" ? "border-accent text-accent" : s === "failed" ? "border-[#b3261e] text-[#b3261e]" : "border-line text-ink-2";
  return <span className={`border px-1.5 py-0.5 font-mono text-[0.7rem] uppercase tracking-[0.08em] ${tone}`}>{s}</span>;
}

function count(o: Order, file: "book" | "bonus") {
  return (o.downloads ?? []).filter((d) => d.file === file).length;
}

// One row per email address: who bought, how to reach them, what they paid and how often they downloaded.
function Buyers({ orders }: { orders: Order[] }) {
  const byEmail = new Map<string, Order[]>();
  for (const o of orders) byEmail.set(o.email, [...(byEmail.get(o.email) ?? []), o]);
  const buyers = [...byEmail.values()]; // orders are newest first, so each list's first order is the latest
  if (!buyers.length) return <Empty>No buyers yet.</Empty>;
  return (
    <table className="w-full min-w-[860px] border-collapse text-sm">
      <thead>
        <tr>
          {["Name", "Email", "Mobile", "Orders", "Paid", "Last order", "Book downloads", "Bonus downloads"].map((h) => (
            <th key={h} className={th}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {buyers.map((list) => {
          const latest = list[0];
          const paid = list.filter((o) => o.status === "paid");
          return (
            <tr key={latest.email}>
              <td className={`${td} font-semibold`}>{latest.name}</td>
              <td className={td}>
                <a href={`mailto:${latest.email}`} className="underline underline-offset-4">
                  {latest.email}
                </a>
              </td>
              <td className={`${td} whitespace-nowrap`}>
                <a href={`tel:+91${latest.phone}`}>{latest.phone}</a>
              </td>
              <td className={td}>{list.length}</td>
              <td className={`${td} whitespace-nowrap`}>{paid.length ? `${paid.length} · ${formatINR(paid.reduce((s, o) => s + o.amountPaise, 0))}` : "—"}</td>
              <td className={`${td} whitespace-nowrap`}>
                {ist(latest.createdAt)} <Status s={latest.status} />
              </td>
              <td className={td}>{list.reduce((s, o) => s + count(o, "book"), 0)}</td>
              <td className={td}>{list.reduce((s, o) => s + count(o, "bonus"), 0)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Orders({ orders }: { orders: Order[] }) {
  if (!orders.length) return <Empty>No orders yet.</Empty>;
  return (
    <table className="w-full min-w-[1100px] border-collapse text-sm">
      <thead>
        <tr>
          {["Order", "Buyer", "Amount", "Status", "Created", "Paid", "Link emailed", "Downloads"].map((h) => (
            <th key={h} className={th}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td className={`${td} whitespace-nowrap`}>
              <Link href={`/order/${o.id}`} className="font-mono underline underline-offset-4">
                {o.id}
              </Link>
              <span className="block text-xs text-ink-3">
                {o.provider}
                {o.providerRef ? ` · ${o.providerRef}` : ""}
              </span>
            </td>
            <td className={td}>
              <span className="font-semibold">{o.name}</span>
              <span className="block text-ink-2">{o.email}</span>
              <span className="block text-ink-2">{o.phone}</span>
            </td>
            <td className={`${td} whitespace-nowrap`}>{formatINR(o.amountPaise)}</td>
            <td className={td}>
              <Status s={o.status} />
            </td>
            <td className={`${td} whitespace-nowrap`}>{ist(o.createdAt)}</td>
            <td className={`${td} whitespace-nowrap`}>{ist(o.paidAt)}</td>
            <td className={`${td} whitespace-nowrap`}>{ist(o.downloadEmailedAt)}</td>
            <td className={td}>
              {o.downloads?.length ? (
                <details>
                  <summary className="cursor-pointer whitespace-nowrap">
                    Book {count(o, "book")} · Bonus {count(o, "bonus")}
                  </summary>
                  <ul className="mt-2 space-y-1 text-xs text-ink-2">
                    {[...o.downloads].reverse().map((d, i) => (
                      <li key={i} className="whitespace-nowrap">
                        {FILE_LABEL[d.file]}, {ist(d.at)}
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <span className="text-ink-3">None</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Downloads({ rows }: { rows: { file: "book" | "bonus"; at: string; order: Order }[] }) {
  if (!rows.length) return <Empty>No downloads yet. Each PDF served from a download link is listed here.</Empty>;
  return (
    <table className="w-full min-w-[760px] border-collapse text-sm">
      <thead>
        <tr>
          {["When", "File", "Buyer", "Email", "Order"].map((h) => (
            <th key={h} className={th}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((d, i) => (
          <tr key={i}>
            <td className={`${td} whitespace-nowrap`}>{ist(d.at)}</td>
            <td className={td}>{FILE_LABEL[d.file]}</td>
            <td className={`${td} font-semibold`}>{d.order.name}</td>
            <td className={td}>{d.order.email}</td>
            <td className={`${td} font-mono`}>{d.order.id}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
