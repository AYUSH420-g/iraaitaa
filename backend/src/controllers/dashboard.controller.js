import {
  addCustomProductTag,
  deleteCustomProductTag,
  getAdminSiteSettings,
  getDashboardSummary,
  updateHeroImages,
  updateSiteStatus,
  updateWelcomePopup,
} from "../services/dashboard.service.js";
import {
  addCustomTagSchema,
  deleteCustomTagSchema,
  updateHeroImagesSchema,
  updateSiteStatusSchema,
  updateWelcomePopupSchema,
} from "../validators/settings.validator.js";

export async function getDashboard(_req, res, next) {
  try {
    const summary = await getDashboardSummary();
    return res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getSettings(_req, res, next) {
  try {
    const settings = await getAdminSiteSettings();
    return res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchSiteStatus(req, res, next) {
  try {
    const parsed = updateSiteStatusSchema.parse(req.body);
    const updated = await updateSiteStatus(parsed, {
      admin: req.admin,
      adminSession: req.adminSession,
    });
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchHeroImages(req, res, next) {
  try {
    const parsed = updateHeroImagesSchema.parse(req.body);
    const updated = await updateHeroImages(parsed, {
      admin: req.admin,
    });
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function postCustomTag(req, res, next) {
  try {
    const parsed = addCustomTagSchema.parse(req.body);
    const updated = await addCustomProductTag(parsed, {
      admin: req.admin,
    });
    return res.status(201).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function removeCustomTag(req, res, next) {
  try {
    const parsed = deleteCustomTagSchema.parse(req.body);
    const updated = await deleteCustomProductTag(parsed, {
      admin: req.admin,
    });
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function patchWelcomePopup(req, res, next) {
  try {
    const parsed = updateWelcomePopupSchema.parse(req.body);
    const updated = await updateWelcomePopup(parsed, {
      admin: req.admin,
    });
    return res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}
