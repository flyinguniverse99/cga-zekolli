import type { SupabaseClient } from "@supabase/supabase-js";
import QRCode from "qrcode";

export const generateAndSaveQRCode = async (
  invoiceId: string,
  db: SupabaseClient,
): Promise<string> => {
  const qrCodeDataUrl = await QRCode.toDataURL(invoiceId);
  const qrCodeBlob = await fetch(qrCodeDataUrl).then((response) => response.blob());
  const objectPath = `${invoiceId}/qrcode.png`;

  const { error: uploadError } = await db.storage
    .from("invoices")
    .upload(objectPath, qrCodeBlob, {
      contentType: "image/png",
      upsert: true,
    });
  if (uploadError) throw new Error(`Failed to upload invoice QR code: ${uploadError.message}`);

  const { data } = db.storage.from("invoices").getPublicUrl(objectPath);
  const { error: updateError } = await db
    .from("invoices")
    .update({ qrCodeUrl: data.publicUrl })
    .eq("id", invoiceId);
  if (updateError) throw new Error(`Failed to save invoice QR code URL: ${updateError.message}`);

  return data.publicUrl;
};
