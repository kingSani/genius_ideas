import { desc } from "drizzle-orm";
import { db } from "@/app/db";
import { enquiriesTable } from "@/app/db/schema";
import { deleteEnquiry, setEnquiryStatus } from "@/app/admin/actions";
import { Empty, PageHeader, dangerBtn, smallBtn } from "@/app/components/admin/AdminUI";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import StatusBadge from "@/app/components/StatusBadge";
import { formatDate } from "@/app/lib/utilities";

export default async function AdminEnquiries() {
  const rows = await db.select().from(enquiriesTable).orderBy(desc(enquiriesTable.createdAt)).limit(200);

  return (
    <>
      <PageHeader title={`Bulk Enquiries (${rows.length})`} />
      {rows.length === 0 ? (
        <Empty>No enquiries yet.</Empty>
      ) : (
        <ul className="space-y-4">
          {rows.map((e) => (
            <li key={e.id} className="border border-neutral-200 p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{e.name}{e.organisation ? ` • ${e.organisation}` : ""}</p>
                  <p className="text-xs text-neutral-500">
                    <a href={`mailto:${e.email}`} className="underline">{e.email}</a>
                    {e.phone ? ` • ${e.phone}` : ""} • {formatDate(e.createdAt)}
                  </p>
                </div>
                <StatusBadge status={e.status} />
              </div>
              {e.quantity && <p className="text-xs font-bold uppercase tracking-wider text-neutral-600">Quantity: {e.quantity}</p>}
              <p className="text-sm text-neutral-700 whitespace-pre-line leading-relaxed">{e.details}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {e.status !== "contacted" && (
                  <form action={setEnquiryStatus.bind(null, e.id, "contacted")}><button className={smallBtn}>Mark contacted</button></form>
                )}
                {e.status !== "closed" && (
                  <form action={setEnquiryStatus.bind(null, e.id, "closed")}><button className={smallBtn}>Close</button></form>
                )}
                {e.status !== "new" && (
                  <form action={setEnquiryStatus.bind(null, e.id, "new")}><button className={smallBtn}>Reopen</button></form>
                )}
                <form action={deleteEnquiry.bind(null, e.id)}>
                  <ConfirmButton message="Delete this enquiry?" className={dangerBtn}>Delete</ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
