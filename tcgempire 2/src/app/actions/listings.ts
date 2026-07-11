"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export type ActionState = { error?: string; message?: string } | null;

export async function createListing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Connect Supabase to enable selling (see README)." };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/sell");

  const title = String(formData.get("title") ?? "").trim();
  const price = Number(formData.get("price"));
  if (title.length < 3) return { error: "Title must be at least 3 characters." };
  if (!Number.isFinite(price) || price <= 0) return { error: "Enter a valid price." };

  // Optional image upload → Supabase Storage (public bucket).
  let imageUrl: string | null = null;
  const file = formData.get("image") as File | null;
  if (file && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return { error: "Image must be under 5 MB." };
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("listing-images")
      .upload(path, file, { contentType: file.type });
    if (uploadError) return { error: `Image upload failed: ${uploadError.message}` };
    imageUrl = supabase.storage.from("listing-images").getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from("listings").insert({
    seller_id: user.id,
    title,
    description: String(formData.get("description") ?? ""),
    price,
    condition: String(formData.get("condition") || "Near Mint"),
    printing: String(formData.get("printing") || "Normal"),
    quantity: Number(formData.get("quantity") || 1),
    image_url: imageUrl,
  });
  if (error) return { error: error.message };

  revalidatePath("/sell");
  return { message: "Listing published. It's now live in the marketplace." };
}

export async function cancelListing(formData: FormData) {
  if (!isSupabaseConfigured()) return;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("listings")
    .update({ status: "cancelled" })
    .eq("id", String(formData.get("id")))
    .eq("seller_id", user.id);
  revalidatePath("/sell");
}
