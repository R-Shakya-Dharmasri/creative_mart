import { Router, type Request, type Response, type NextFunction } from "express";
import mongoose from "mongoose";
import multer from "multer";
import path from "node:path";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { fileTypeFromBuffer } from "file-type";
import User from "../models/User.js";
import { requireUser, type AuthenticatedUserRequest } from "../middleware/userAuthMiddleware.js";
import { requireAdmin } from "../middleware/authMiddleware.js";
import { Seller, Listing, categories } from "./models.js";
const router = Router();
const storage = path.resolve(process.cwd(), "uploads", "seller-media");
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 30 * 1024 * 1024, files: 1, fields: 4, fieldSize: 12000, parts: 5 } });
const mediaTypes = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"];
class BadRequest extends Error { constructor(message: string, public status = 400) { super(message); } }
const uid = (req: Request) => (req as AuthenticatedUserRequest).userId!;
const str = (v: unknown, min: number, max: number, label: string) => {
  if (typeof v !== "string" || v.trim().length < min || v.trim().length > max) throw new BadRequest(`${label} must contain ${min}–${max} characters.`);
  return v.trim();
};
const category = (v: unknown) => {
  if (typeof v !== "string" || !categories.some(c => c === v)) throw new BadRequest("Choose a valid category.");
  return v;
};
const id = (v: unknown) => { if (typeof v !== "string" || !/^[a-f0-9]{24}$/i.test(v)) throw new BadRequest("Invalid ID.", 404); return v; };
const page = (req: Request) => Math.min(10000, Math.max(1, Math.floor(Number(req.query.page) || 1)));
const regex = (v: string) => new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
const sellerData = (body: Record<string, unknown>) => {
  const whatsapp = str(body.whatsapp, 8, 16, "WhatsApp number").replace(/^\+/, "");
  if (!/^[1-9]\d{7,14}$/.test(whatsapp) || body.consent !== true) throw new BadRequest("Enter an international WhatsApp number and consent to public contact.");
  return { displayName: str(body.displayName, 2, 100, "Display name"), category: category(body.category), bio: str(body.bio, 10, 2000, "Bio"), whatsapp };
};
const listingData = (body: Record<string, unknown>) => {
  if ((typeof body.price !== "string" && typeof body.price !== "number") || String(body.price).trim() === "") throw new BadRequest("Enter a valid starting price.");
  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0 || price > 10000000) throw new BadRequest("Price must be between 0 and 10,000,000 LKR.");
  return { title: str(body.title, 3, 150, "Title"), description: str(body.description, 10, 3000, "Description"), category: category(body.category), price: Math.round(price * 100) / 100 };
};
async function ownSeller(req: Request) {
  const seller = await Seller.findOne({ userId: uid(req) });
  if (!seller || seller.status === "suspended") throw new BadRequest("Seller workspace unavailable.", 403);
  return seller;
}
// Search approved profiles and their approved services, with database pagination.
router.get("/creators", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  const cat = typeof req.query.category === "string" && req.query.category ? category(req.query.category) : "";
  const current = page(req); const size = 24;
  const search = q ? regex(q) : null;
  const serviceFilter = { status: "approved" as const, ...(cat ? { category: cat } : {}), ...(search ? { $or: [{ title: search }, { description: search }] } : {}) };
  const serviceSellers = (cat || q) ? await Listing.find(serviceFilter).distinct("sellerId") : [];
  const profileFilter = { ...(cat ? { category: cat } : {}), ...(search ? { $or: [{ displayName: search }, { bio: search }, { category: search }] } : {}) };
  const filter = { status: "approved", ...(cat || q ? { $or: [profileFilter, { _id: { $in: serviceSellers } }] } : {}) };
  const [result] = await Seller.aggregate([
    { $match: filter },
    { $lookup: { from: User.collection.name, localField: "userId", foreignField: "_id", as: "account" } },
    { $match: { "account.isActive": true } },
    { $sort: { createdAt: -1, _id: -1 } },
    { $facet: { items: [
      { $skip: (current-1)*size }, { $limit: size },
      { $lookup: { from: Listing.collection.name, let: { seller: "$_id" }, pipeline: [
        { $match: { $expr: { $eq: ["$sellerId", "$$seller"] }, status: "approved", mime: /^image\// } },
        { $sort: { createdAt: -1, _id: -1 } }, { $limit: 1 }, { $project: { _id: 1 } }
      ], as: "cover" } },
      { $project: { displayName: 1, bio: 1, category: 1, coverId: { $arrayElemAt: ["$cover._id", 0] } } }
    ], total: [{ $count: "count" }] } }
  ]);
  res.json({ items: result?.items ?? [], total: result?.total?.[0]?.count ?? 0 });
});
router.get("/creators/:id", async (req, res) => {
  const seller = await Seller.findOne({ _id:id(req.params.id), status:"approved" });
  if (!seller || !await User.exists({ _id:seller.userId, isActive:true })) throw new BadRequest("Creator not found.",404);
  const listings = await Listing.find({sellerId:seller._id,status:"approved"}).sort({createdAt:-1}).limit(100).select("-fileName");
  res.json({ seller:{_id:seller.id,displayName:seller.displayName,category:seller.category,bio:seller.bio,whatsapp:seller.whatsapp}, listings });
});
router.get("/media/:id", async (req,res,next) => {
  const item = await Listing.findOne({_id:id(req.params.id),status:"approved"});
  const seller = item && await Seller.findOne({_id:item.sellerId,status:"approved"});
  if (!item || !seller || !await User.exists({_id:seller.userId,isActive:true})) throw new BadRequest("Media not available.",404);
  res.set("Cache-Control", "private, no-store").type(item.mime).sendFile(item.fileName,{root:storage},err=>{if(err)next(err);});
});
router.get("/seller-status", requireUser, async(req,res)=>{const seller=await Seller.findOne({userId:uid(req)}).select("status");res.json({hasSeller:Boolean(seller),status:seller?.status??null});});
router.get("/me", requireUser, async(req,res)=>{
  const seller = await Seller.findOne({userId:uid(req)});
  const listings = seller ? await Listing.find({sellerId:seller._id}).sort({createdAt:-1}).limit(100).select("-fileName") : [];
  res.json({seller,listings});
});
router.post("/seller",requireUser,async(req,res)=>{
  if(await Seller.exists({userId:uid(req)}))throw new BadRequest("Seller profile already exists.",409);
  const seller=await Seller.create({...sellerData(req.body??{}),userId:uid(req),status:"pending"});
  res.status(201).json({seller});
});
router.patch("/seller",requireUser,async(req,res)=>{
  const seller=await ownSeller(req);
  const updated=await Seller.findOneAndUpdate({_id:seller._id,status:{$ne:"suspended"}},{$set:{...sellerData(req.body??{}),status:"pending"}},{new:true,runValidators:true});
  if(!updated)throw new BadRequest("Seller workspace unavailable.",403);
  res.json({seller:updated});
});
router.post("/listings",requireUser,async(req,_res,next)=>{await ownSeller(req);next();},upload.single("media"),async(req,res)=>{
  const seller=await ownSeller(req);
  if(await Listing.countDocuments({sellerId:seller._id})>=100)throw new BadRequest("Maximum 100 listings per seller.");
  const data=listingData(req.body??{});
  if(!req.file)throw new BadRequest("Upload a portfolio image or video.");
  const detected=await fileTypeFromBuffer(req.file.buffer);
  if(!detected || !mediaTypes.includes(detected.mime) || detected.mime!==req.file.mimetype)throw new BadRequest("Invalid media. Use JPG, PNG, WEBP, MP4 or WEBM.");
  const fileName=`${randomUUID()}.${detected.ext}`;
  await fs.mkdir(storage,{recursive:true});
  const target=path.join(storage,fileName);
  try { await fs.writeFile(target,req.file.buffer,{flag:"wx"}); const listing=await Listing.create({...data,sellerId:seller._id,fileName,mime:detected.mime,status:"pending"}); res.status(201).json({id:listing.id}); }
  catch(err){await fs.unlink(target).catch(()=>{});throw err;}
});
router.patch("/listings/:id",requireUser,async(req,res)=>{
  const seller=await ownSeller(req);
  const item=await Listing.findOneAndUpdate({_id:id(req.params.id),sellerId:seller._id},{$set:{...listingData(req.body??{}),status:"pending"}},{new:true,runValidators:true});
  if(!item)throw new BadRequest("Listing not found.",404);
  res.json({id:item.id});
});
router.delete("/listings/:id",requireUser,async(req,res)=>{
  const seller=await ownSeller(req);
  const item=await Listing.findOneAndDelete({_id:id(req.params.id),sellerId:seller._id});
  if(!item)throw new BadRequest("Listing not found.",404);
  await fs.unlink(path.join(storage,path.basename(item.fileName))).catch(err=>console.error("Seller media cleanup failed",err));
  res.json({success:true});
});
// Private owner preview (including pending media); admin can preview with its own token.
function servePrivate(_req:Request,res:Response,next:NextFunction,fileName:string,mime:string){res.set("Cache-Control","private, no-store").type(mime).sendFile(fileName,{root:storage},err=>{if(err)next(err);});}
router.get("/my-media/:id",requireUser,async(req,res,next)=>{const seller=await Seller.findOne({userId:uid(req)});const item=seller&&await Listing.findOne({_id:id(req.params.id),sellerId:seller._id});if(!item)throw new BadRequest("Media not found.",404);servePrivate(req,res,next,item.fileName,item.mime);});
router.patch("/account",requireUser,async(req,res)=>{
  const name=str(req.body?.name,2,100,"Name");
  await User.updateOne({_id:uid(req)},{$set:{name}},{runValidators:true});res.json({success:true});
});
router.patch("/account/password",requireUser,async(req,res)=>{
  const {currentPassword,newPassword}=req.body??{};
  if(typeof currentPassword!=="string"||Buffer.byteLength(currentPassword)>72||typeof newPassword!=="string"||newPassword.length<8||Buffer.byteLength(newPassword)>72)throw new BadRequest("Enter your current password and a new password of 8–72 UTF-8 bytes.");
  const user=await User.findById(uid(req)).select("+passwordHash");
  if(!user?.passwordHash||!await bcrypt.compare(currentPassword,user.passwordHash))throw new BadRequest("Incorrect current password.");
  const result=await User.updateOne({_id:user._id,passwordHash:user.passwordHash},{$set:{passwordHash:await bcrypt.hash(newPassword,12)}});if(!result.matchedCount)throw new BadRequest("Password changed in another request. Please retry.",409);res.json({success:true});
});
router.get("/admin/users",requireAdmin,async(req,res)=>{
  const q=typeof req.query.q==="string"?req.query.q.trim().slice(0,100):"";
  const filter=q?{$or:[{name:regex(q)},{email:regex(q)}]}:{};
  const users=await User.find(filter).select("name email isActive createdAt").sort({createdAt:-1}).skip((page(req)-1)*25).limit(25).lean();
  const sellers=await Seller.find({userId:{$in:users.map(u=>u._id)}}).lean();
  res.json({items:users.map(u=>({...u,seller:sellers.find(s=>String(s.userId)===String(u._id))??null})),total:await User.countDocuments(filter),sellerCount:await Seller.countDocuments()});
});
router.patch("/admin/users/:id",requireAdmin,async(req,res)=>{
  if(typeof req.body?.isActive!=="boolean")throw new BadRequest("Invalid account status.");
  const user=await User.findByIdAndUpdate(id(req.params.id),{$set:{isActive:req.body.isActive}});
  if(!user)throw new BadRequest("User not found.",404);res.json({success:true});
});
router.patch("/admin/sellers/:id",requireAdmin,async(req,res)=>{
  const status=req.body?.status;if(!["pending","approved","suspended"].includes(status))throw new BadRequest("Invalid seller status.");
  const seller=await Seller.findByIdAndUpdate(id(req.params.id),{$set:{status}},{runValidators:true});if(!seller)throw new BadRequest("Seller not found.",404);res.json({success:true});
});
router.get("/admin/listings",requireAdmin,async(req,res)=>{
  const status = req.query.status;
  const filter =
    status === "pending" || status === "approved" || status === "hidden"
      ? { status } as const
      : {};
  const items=await Listing.find(filter).select("-fileName").populate("sellerId","displayName status").sort({createdAt:-1}).skip((page(req)-1)*25).limit(25);
  res.json({items,total:await Listing.countDocuments(filter)});
});
router.get("/admin/media/:id",requireAdmin,async(req,res,next)=>{const item=await Listing.findById(id(req.params.id));if(!item)throw new BadRequest("Media not found.",404);servePrivate(req,res,next,item.fileName,item.mime);});
router.patch("/admin/listings/:id",requireAdmin,async(req,res)=>{
  const status=req.body?.status;if(!["pending","approved","hidden"].includes(status))throw new BadRequest("Invalid listing status.");
  const listing=await Listing.findByIdAndUpdate(id(req.params.id),{$set:{status}},{runValidators:true});if(!listing)throw new BadRequest("Listing not found.",404);res.json({success:true});
});
router.use((err:unknown,_req:Request,res:Response,next:NextFunction)=>{
  if(res.headersSent){next(err);return;}
  if(err instanceof BadRequest){res.status(err.status).json({message:err.message});return;}
  if(err instanceof multer.MulterError){res.status(400).json({message:err.code==="LIMIT_FILE_SIZE"?"Maximum upload size is 30 MB.":"Invalid upload."});return;}
  if(err instanceof mongoose.Error.ValidationError){res.status(400).json({message:"Invalid input."});return;}
  if(typeof err==="object"&&err!==null&&"code" in err&&err.code===11000){res.status(409).json({message:"Record already exists."});return;}
  console.error("Marketplace error",err);res.status(500).json({message:"Marketplace request failed."});
});
export default router;
