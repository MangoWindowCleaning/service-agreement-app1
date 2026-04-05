import { supabase } from "@/lib/supabase";
import { NextResponse } from "next/server";

// GET - list all agreements
export async function GET() {
  const { data, error } = await supabase
    .from("agreements")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ agreements: data });
}

// POST - create new agreement
export async function POST(request) {
  const body = await request.json();

  const { data, error } = await supabase
    .from("agreements")
    .insert({
      version: body.version,
      company_name: body.company_name,
      customer_name: body.customer_name,
      phone: body.phone,
      address: body.address,
      service_date: body.service_date,
      arrival_window: body.arrival_window,
      services: body.services,
      selected_plan: body.selected_plan,
      base_price: body.base_price,
      discount: body.discount,
      tax: body.tax,
      total: body.total,
      status: "pending",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id: data.id });
}
