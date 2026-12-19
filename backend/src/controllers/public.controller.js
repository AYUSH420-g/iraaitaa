import {
  getPublicCategories,
  getPublicProductBySlug,
  getPublicProducts,
  getPublicSiteSettings,
  getPublicSubcategoriesByCategorySlug,
  searchPublicProducts,
} from "../services/public.service.js";
import {
  getPublicPastEvents,
  getPublicUpcomingEvents,
} from "../services/event.service.js";

export async function listPublicProducts(req, res, next) {
  try {
    const data = await getPublicProducts(req.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicProduct(req, res, next) {
  try {
    const data = await getPublicProductBySlug(req.params.slug);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listPublicCategories(_req, res, next) {
  try {
    const data = await getPublicCategories();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listPublicSubcategories(req, res, next) {
  try {
    const data = await getPublicSubcategoriesByCategorySlug(req.params.slug);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function searchPublic(req, res, next) {
  try {
    const data = await searchPublicProducts({
      q: req.query.q,
      limit: req.query.limit ? Number(req.query.limit) : 6,
    });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listPublicEvents(_req, res, next) {
  try {
    const data = await getPublicUpcomingEvents();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function listPublicPastEvents(_req, res, next) {
  try {
    const data = await getPublicPastEvents();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getSiteStatus(_req, res, next) {
  try {
    const data = await getPublicSiteSettings();
    res.set("Cache-Control", "no-store");
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}
