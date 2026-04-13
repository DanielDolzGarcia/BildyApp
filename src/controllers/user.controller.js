import { asyncHandler } from '../utils/httpError.js';
import { UserService } from '../services/user.service.js';

export const register = asyncHandler(async (req, res) => {
  const r = await UserService.signUp(req.body);
  res.status(201).json(r);
});

export const login = asyncHandler(async (req, res) => {
  res.json(await UserService.signIn(req.body));
});

export const confirm = asyncHandler(async (req, res) => {
  const user = await UserService.confirmCode(req.user._id, req.body.code);
  res.json({ ok: true, user });
});

export const onboarding = asyncHandler(async (req, res) => {
  res.json(await UserService.fillProfile(req.user._id, req.body));
});

export const company = asyncHandler(async (req, res) => {
  res.json(await UserService.assignCompany(req.user._id, req.body));
});

export const logo = asyncHandler(async (req, res) => {
  const c = await UserService.setLogo(req.user._id, req.file);
  res.json({ logo: c.logoUrl, company: c });
});

export const me = asyncHandler(async (req, res) => {
  res.json(await UserService.profile(req.user._id));
});

export const refresh = asyncHandler(async (req, res) => {
  res.json(await UserService.rotate(req.body.refreshToken));
});

export const logout = asyncHandler(async (req, res) => {
  await UserService.signOut(req.user._id);
  res.json({ ok: true });
});

export const remove = asyncHandler(async (req, res) => {
  // zod ya nos lo transforma a boolean
  const soft = req.qv?.soft ?? true;
  await UserService.drop(req.user._id, soft);
  res.json({ ok: true, soft });
});

export const invite = asyncHandler(async (req, res) => {
  const r = await UserService.invite(req.user, req.body.email);
  res.status(201).json({ ok: true, ...r });
});

export const changePassword = asyncHandler(async (req, res) => {
  await UserService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  res.json({ ok: true });
});
