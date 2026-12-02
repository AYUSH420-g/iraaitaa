import { prisma } from "../config/database.js";

/**
 * Blocks public storefront APIs with HTTP 503 when SiteSettings.isSiteOnline is false.
 */
export async function checkMaintenanceMode(req, res, next) {
  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: 1 },
      select: { isSiteOnline: true, maintenanceMessage: true },
    });

    if (settings && settings.isSiteOnline === false) {
      res.set("Retry-After", "300");
      return res.status(503).json({
        success: false,
        error: {
          code: "MAINTENANCE_MODE",
          message:
            settings.maintenanceMessage ||
            "The storefront is currently undergoing scheduled maintenance.",
        },
      });
    }

    return next();
  } catch (err) {
    return next(err);
  }
}
