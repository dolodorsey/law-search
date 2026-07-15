import { parseImportPayload, validateCandidate } from "@the-law/ingestion";
import { getAdminUser } from "@/lib/supabase/server";

const allowedRoles = new Set(["admin", "publisher", "operator"]);

export async function POST(request: Request) {
  const { db, user, roles } = await getAdminUser();
  if (!db || !user) return Response.json({ error: "Authentication required." }, { status: 401 });
  if (!roles.some((role) => allowedRoles.has(role))) return Response.json({ error: "Operator role required." }, { status: 403 });
  try {
    const body = (await request.json()) as { format?: "csv" | "json"; payload?: string };
    if (!body.format || typeof body.payload !== "string") return Response.json({ error: "Format and payload are required." }, { status: 400 });
    const rows = parseImportPayload(body.payload, body.format);
    if (!rows.length) return Response.json({ error: "Import contains no rows." }, { status: 400 });
    if (rows.length > 5_000) return Response.json({ error: "Imports are limited to 5,000 rows per batch." }, { status: 413 });

    const validations = rows.map(validateCandidate);
    const blocked = validations.filter((result) => result.messages.some((message) => message.severity === "fatal" || message.severity === "blocking")).length;
    const { data: batch, error: batchError } = await db.from("import_batches").insert({
      import_type: body.format, uploaded_by: user.id, idempotency_key: crypto.randomUUID(), status: "validating",
      row_count: rows.length, processed_count: rows.length, blocked_count: blocked,
      started_at: new Date().toISOString(), completed_at: new Date().toISOString(),
    }).select("id").single();
    if (batchError || !batch) throw batchError ?? new Error("Batch could not be created.");

    const { data: items, error: itemError } = await db.from("import_items").insert(rows.map((row, index) => ({
      batch_id: batch.id, source_row: index + 1, original_payload: row,
      normalized_payload: validations[index].candidate ?? null,
      status: validations[index].messages.length ? "blocked" : "pending_review",
      matching_decision: "pending_matching", target_entity_type: "law_version",
    }))).select("id,source_row");
    if (itemError || !items) throw itemError ?? new Error("Import items could not be staged.");

    const errors = items.flatMap((item) => validations[item.source_row - 1].messages.map((message) => ({
      item_id: item.id, rule_code: message.ruleCode, severity: message.severity,
      field: message.field, message: message.message,
    })));
    if (errors.length) {
      const { error } = await db.from("validation_errors").insert(errors);
      if (error) throw error;
    }
    await db.from("import_batches").update({ status: blocked ? "blocked" : "pending_review" }).eq("id", batch.id);
    return Response.json({ batchId: batch.id, rows: rows.length, blocked }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Import failed." }, { status: 400 });
  }
}
