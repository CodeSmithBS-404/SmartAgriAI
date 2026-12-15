import { NextRequest, NextResponse } from "next/server";
import {
  isValidUuid,
  MAX_NUMERIC_VALUE,
  sanitizeFiniteNumber,
  sanitizeSearchQuery,
} from "@/lib/apiSecurity";
import { requireAuthenticatedUser } from "@/lib/supabase/require-user";
import type {
  FarmKhataEntry,
  KhataEntryType,
  KhataExpenseCategory,
  KhataQuantityUnit,
} from "@/lib/types";

const VALID_CATEGORIES = new Set<KhataExpenseCategory>([
  "seeds",
  "fertilizer",
  "pesticide",
  "irrigation",
  "labor",
  "machinery",
  "transport",
  "storage",
  "other",
]);

function isMissingTableOrColumnError(code?: string, message?: string): boolean {
  const msg = (message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    code === "PGRST204" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the")
  );
}

interface KhataRow {
  id: string;
  user_id: string;
  type: KhataEntryType;
  crop: string;
  category: KhataExpenseCategory | null;
  amount: number | string;
  quantity: number | string | null;
  quantity_unit: KhataQuantityUnit | null;
  rate_per_unit: number | string | null;
  note: string | null;
  entry_date: string;
  created_at: string;
  updated_at: string;
}

function mapRow(row: KhataRow): FarmKhataEntry {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type === "sale" ? "sale" : "expense",
    crop: row.crop || "Wheat",
    category:
      row.category && VALID_CATEGORIES.has(row.category)
        ? row.category
        : undefined,
    amount: Number(row.amount) || 0,
    quantity: row.quantity !== null ? Number(row.quantity) : undefined,
    quantityUnit:
      row.quantity_unit === "kg"
        ? "kg"
        : row.quantity !== null
          ? "qtl"
          : undefined,
    ratePerUnit:
      row.rate_per_unit !== null ? Number(row.rate_per_unit) : undefined,
    note: row.note ?? undefined,
    entryDate: row.entry_date || new Date().toISOString().slice(0, 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  let body: Partial<FarmKhataEntry> = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const type: KhataEntryType = body.type === "sale" ? "sale" : "expense";
  const crop = sanitizeSearchQuery(body.crop, 60) || "Wheat";
  const category =
    type === "expense" && body.category && VALID_CATEGORIES.has(body.category)
      ? body.category
      : type === "expense"
        ? "other"
        : null;
  const validatedAmt = sanitizeFiniteNumber(body.amount, 0, MAX_NUMERIC_VALUE);
  const amount =
    validatedAmt !== null ? Math.round(validatedAmt * 100) / 100 : 0;
  const validatedQty = sanitizeFiniteNumber(body.quantity, 0.01, MAX_NUMERIC_VALUE);
  const quantity =
    type === "sale" && validatedQty !== null
      ? Math.round(validatedQty * 100) / 100
      : null;
  const quantityUnit: KhataQuantityUnit | null =
    quantity !== null ? (body.quantityUnit === "kg" ? "kg" : "qtl") : null;
  const validatedRate = sanitizeFiniteNumber(
    body.ratePerUnit,
    0.01,
    MAX_NUMERIC_VALUE
  );
  const ratePerUnit =
    type === "sale" && validatedRate !== null
      ? Math.round(validatedRate * 100) / 100
      : null;
  const note = sanitizeSearchQuery(body.note, 200) || null;
  const entryDate =
    typeof body.entryDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate)
      ? body.entryDate
      : new Date().toISOString().slice(0, 10);
  const nowIso = new Date().toISOString();

  const fallbackEntry: FarmKhataEntry = {
    id,
    userId: user.id,
    type,
    crop,
    category: category ?? undefined,
    amount,
    quantity: quantity ?? undefined,
    quantityUnit: quantityUnit ?? undefined,
    ratePerUnit: ratePerUnit ?? undefined,
    note: note ?? undefined,
    entryDate,
    createdAt: body.createdAt || nowIso,
    updatedAt: nowIso,
  };

  const { data, error } = await supabase
    .from("farm_khata_entries")
    .update({
      type,
      crop,
      category,
      amount,
      quantity,
      quantity_unit: quantityUnit,
      rate_per_unit: ratePerUnit,
      note,
      entry_date: entryDate,
      updated_at: nowIso,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (error) {
    if (isMissingTableOrColumnError(error.code, error.message)) {
      return NextResponse.json({
        updated: true,
        savedToCloud: false,
        cloudError: error.message,
        entry: fallbackEntry,
      });
    }
    console.error("[farm_khata:PATCH] Supabase error:", error);
    return NextResponse.json({
      updated: false,
      savedToCloud: false,
      cloudError: error.message,
      entry: fallbackEntry,
    });
  }

  return NextResponse.json({
    updated: true,
    savedToCloud: true,
    entry: data ? mapRow(data as KhataRow) : fallbackEntry,
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { user, supabase, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse || !user || !supabase) {
    return (
      errorResponse ??
      NextResponse.json({ error: "Authentication required." }, { status: 401 })
    );
  }

  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid entry id." }, { status: 400 });
  }

  const { error } = await supabase
    .from("farm_khata_entries")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error && !isMissingTableOrColumnError(error.code, error.message)) {
    console.error("[farm_khata:DELETE] Supabase error:", error);
    return NextResponse.json(
      { error: error.message, savedToCloud: false },
      { status: 403 }
    );
  }

  return NextResponse.json({ deleted: true, savedToCloud: !error });
}
