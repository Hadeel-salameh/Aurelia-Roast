import { getBeans, getLocations, getMenuItems } from "@/lib/server/catalog";
import { handleError, ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

/** GET /api/catalog — full public catalogue (menu, beans, houses). */
export async function GET() {
  try {
    const [menu, beans, locations] = await Promise.all([
      getMenuItems(),
      getBeans(),
      getLocations(),
    ]);
    return ok({ menu, beans, locations });
  } catch (err) {
    return handleError(err);
  }
}
