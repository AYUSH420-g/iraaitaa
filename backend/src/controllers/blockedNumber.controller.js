import mongoose from "mongoose";
import {
  checkBlockedNumberSchema,
  createBlockedNumberSchema,
} from "../validators/blockedNumber.validator.js";
import {
  addBlockedNumber,
  checkPhoneNumberBlocked,
  listBlockedNumbers,
  removeBlockedNumber,
} from "../services/blockedNumber.service.js";
import { BadRequestError } from "../utils/errors.js";

export async function getBlockedNumbers(req, res, next) {
  try {
    const items = await listBlockedNumbers();
    return res.status(200).json({ success: true, data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createBlockedNumber(req, res, next) {
  try {
    const parsed = createBlockedNumberSchema.parse(req.body);
    const created = await addBlockedNumber({
      phone: parsed.phone,
      reason: parsed.reason,
      adminId: req.admin.id,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    return next(err);
  }
}

export async function deleteBlockedNumber(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      throw new BadRequestError("Invalid blocked number id");
    }
    await removeBlockedNumber({ id, adminId: req.admin.id });
    return res.status(200).json({
      success: true,
      message: "Number removed from block list",
    });
  } catch (err) {
    return next(err);
  }
}

export async function checkPhoneBlock(req, res, next) {
  try {
    const parsed = checkBlockedNumberSchema.parse(req.body);
    const result = await checkPhoneNumberBlocked(parsed.phone);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
}
