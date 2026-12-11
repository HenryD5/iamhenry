import type { NextRequest } from "next/server";
import { metForecastQuerySchema } from "@/modules/rain/schemas/met-forecast-query.schema";
import { getMetForecast } from "@/modules/rain/services/met-norway";

// Route Handler: excepción documentada a «las rutas solo importan vistas».
export async function GET(request: NextRequest) {
  const query = metForecastQuerySchema.safeParse({
    lat: request.nextUrl.searchParams.get("lat") ?? "",
    lon: request.nextUrl.searchParams.get("lon") ?? "",
  });
  if (!query.success) return Response.json(null, { status: 400 });
  const forecast = await getMetForecast(query.data.lat, query.data.lon);
  return forecast
    ? Response.json(forecast)
    : Response.json(null, { status: 502 });
}
