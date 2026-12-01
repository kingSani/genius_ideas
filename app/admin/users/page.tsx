import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/app/db";
import { ordersTable, usersTable } from "@/app/db/schema";
import { setUserActive, setUserRole } from "@/app/admin/actions";
import { Empty, PageHeader, TableWrap, dangerBtn, smallBtn, td, th } from "@/app/components/admin/AdminUI";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import Pagination from "@/app/components/Pagination";
import StatusBadge from "@/app/components/StatusBadge";
import { requireAdmin } from "@/app/lib/auth/session";
import { inputClass } from "@/app/lib/ui";
import { formatDate } from "@/app/lib/utilities";

const PAGE_SIZE = 20;

export default async function AdminUsers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string; page?: string }>;
}) {
  const me = await requireAdmin();
  const { q, role, page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const term = q?.trim();
  const like = term ? `%${term.replace(/[\\%_]/g, "\\$&")}%` : null;

  const where = and(
    role === "admin" || role === "customer" ? eq(usersTable.role, role) : undefined,
    like ? or(ilike(usersTable.name, like), ilike(usersTable.email, like)) : undefined,
  );

  const [rows, [{ n }]] = await Promise.all([
    db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        role: usersTable.role,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
        lastLoginAt: usersTable.lastLoginAt,
        orderCount: sql<number>`(select count(*)::int from ${ordersTable} where ${ordersTable.userId} = ${usersTable.id})`,
      })
      .from(usersTable)
      .where(where)
      .orderBy(desc(usersTable.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(usersTable).where(where),
  ]);

  return (
    <>
      <PageHeader title={`Users (${n})`} />

      <form className="flex flex-wrap gap-3 mb-6">
        <input name="q" defaultValue={q} placeholder="Name or email" className={`${inputClass} max-w-xs`} />
        <select name="role" defaultValue={role ?? ""} className={`${inputClass} max-w-48`}>
          <option value="">All roles</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>
        <button className={smallBtn}>Filter</button>
      </form>

      {rows.length === 0 ? (
        <Empty>No users match.</Empty>
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <th className={th}>User</th>
              <th className={th}>Role</th>
              <th className={th}>Status</th>
              <th className={th}>Orders</th>
              <th className={th}>Joined</th>
              <th className={th}>Last sign-in</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {rows.map((u) => {
              const isMe = u.id === me.id;
              return (
                <tr key={u.id}>
                  <td className={td}>
                    <p className="font-bold">{u.name}{isMe && <span className="text-neutral-500 font-normal"> (you)</span>}</p>
                    <p className="text-xs text-neutral-500">{u.email}</p>
                  </td>
                  <td className={td}><StatusBadge status={u.role} /></td>
                  <td className={td}><StatusBadge status={u.isActive ? "active" : "disabled"} /></td>
                  <td className={td}>{u.orderCount}</td>
                  <td className={`${td} text-neutral-600`}>{formatDate(u.createdAt)}</td>
                  <td className={`${td} text-neutral-600`}>{formatDate(u.lastLoginAt)}</td>
                  <td className={td}>
                    {!isMe && (
                      <div className="flex gap-2 justify-end">
                        <form action={setUserRole.bind(null, u.id, u.role === "admin" ? "customer" : "admin")}>
                          <ConfirmButton
                            message={u.role === "admin" ? `Remove admin access for ${u.email}?` : `Give ${u.email} full admin access?`}
                            className={smallBtn}
                          >
                            {u.role === "admin" ? "Make customer" : "Make admin"}
                          </ConfirmButton>
                        </form>
                        <form action={setUserActive.bind(null, u.id, !u.isActive)}>
                          <ConfirmButton
                            message={u.isActive ? `Disable ${u.email}? They will be signed out.` : `Re-enable ${u.email}?`}
                            className={u.isActive ? dangerBtn : smallBtn}
                          >
                            {u.isActive ? "Disable" : "Enable"}
                          </ConfirmButton>
                        </form>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
      <Pagination page={page} totalPages={Math.ceil(n / PAGE_SIZE)} basePath="/admin/users" params={{ q, role }} />
    </>
  );
}
