import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(request, { params }) {
  const { id } = await params;
  const body = await request.json();

  const { data, error } = await supabase
    .from("agreements")
    .update({
      status: "approved",
      signature_data: body.signature_data,
      approved_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Send email notification if Resend is configured
  const resendKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.NOTIFICATION_EMAIL;

  if (resendKey && notifyEmail && resendKey !== "your_resend_api_key_here") {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Service Agreement <onboarding@resend.dev>",
          to: notifyEmail,
          subject: `✓ Agreement Approved — ${data.customer_name}`,
          html: `
            <div style="font-family: sans-serif; max-width: 500px;">
              <h2 style="color: #16a34a;">Agreement Approved</h2>
              <p><strong>${data.customer_name}</strong> has approved their service agreement.</p>
              <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
                <tr><td style="padding: 6px 0; color: #888;">Address</td><td style="padding: 6px 0;">${data.address}</td></tr>
                <tr><td style="padding: 6px 0; color: #888;">Date</td><td style="padding: 6px 0;">${data.service_date}</td></tr>
                <tr><td style="padding: 6px 0; color: #888;">Total</td><td style="padding: 6px 0; font-weight: bold;">$${parseFloat(data.total).toFixed(2)}</td></tr>
                <tr><td style="padding: 6px 0; color: #888;">Plan</td><td style="padding: 6px 0;">${data.selected_plan || "One-time"}</td></tr>
              </table>
              <p style="color: #888; font-size: 13px;">View all agreements on your dashboard.</p>
            </div>
          `,
        }),
      });
    } catch (e) {
      console.error("Email notification failed:", e);
    }
  }

  return NextResponse.json({ success: true });
}
