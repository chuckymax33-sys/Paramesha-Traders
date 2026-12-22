import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getServerSupabaseClient } from "../supabase.server";

const quotationSchema = z.object({
  quotation_date: z.string().date(),
  company_name: z.string().trim().min(1, "Company is required"),
  address: z.string(),
  payment_days: z.number().int().positive(),
  items: z
    .array(
      z.object({
        material: z.string().trim().min(1),
        rate: z.number().nonnegative(),
        royaltyRate: z.number().nonnegative().optional(),
      }),
    )
    .min(1),
});

export const createQuotationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      payload: quotationSchema,
    }),
  )
  .handler(async ({ data: { accessToken, payload } }) => {
    const supabase = getServerSupabaseClient(accessToken);
    const { data, error } = await supabase.from("quotations").insert(payload).select().single();

    if (error) throw new Error(error.message);
    return data;
  });

export const updateQuotationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      id: z.string().uuid(),
      payload: quotationSchema,
    }),
  )
  .handler(async ({ data: { accessToken, id, payload } }) => {
    const supabase = getServerSupabaseClient(accessToken);
    const { data, error } = await supabase
      .from("quotations")
      .update(payload)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) {
      throw new Error(
        "No quotation was updated. Check that you are signed in as its owner and that the UPDATE policy from quotation_migration.sql has been applied in Supabase.",
      );
    }
    return data;
  });

export const deleteQuotationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accessToken: z.string(),
      id: z.string().uuid(),
    }),
  )
  .handler(async ({ data: { accessToken, id } }) => {
    const supabase = getServerSupabaseClient(accessToken);
    const { error } = await supabase.from("quotations").delete().eq("id", id);

    if (error) throw new Error(error.message);
    return { success: true };
  });
