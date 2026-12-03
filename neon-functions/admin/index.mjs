import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getUploadAuthParams } from "@imagekit/next/server";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const databaseUrl = process.env.DATABASE_URL;
const authBaseUrl = process.env.NEON_AUTH_BASE_URL;
const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
if (!databaseUrl || !authBaseUrl || !jwksUrl) {
  throw new Error("DATABASE_URL, NEON_AUTH_BASE_URL and NEON_AUTH_JWKS_URL are required");
}
const db = neon(databaseUrl);
const jwks = createRemoteJWKSet(new URL(jwksUrl));
// Managed Better Auth sets iss and aud to the origin, not the full /neondb/auth URL.
const issuer = new URL(authBaseUrl).origin;
const allowedOrigin = "https://mastercareenterpriselimitedkenya.com";
const allowedOrigins = new Set([allowedOrigin]);
const categories = ["Herbicides", "Insecticides", "Fungicides", "Fertilizers & Foliar Feeds", "Certified Seeds", "Spraying Equipment", "Other Products"];
const productStatuses = ["draft", "published", "archived"];
const fulfilmentStatuses = ["approved", "processing", "packed", "dispatched", "delivered", "cancelled"];

function response(data, status = 200) {
  return Response.json(data, { status, headers: {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Vary": "Origin",
    "Cache-Control": "no-store"
  }});
}
function error(message, status) { return response({ error: message }, status); }
function slugify(value) {
  const slug = String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "product";
}
async function requireStaff(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return { error: error("Sign in to continue.", 401) };
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer });
    if (!payload.sub) return { error: error("Your session is invalid or expired. Sign in again.", 401) };
    const rows = await db`select id,email,name,role,banned from neon_auth."user" where id=${payload.sub}::uuid limit 1`;
    const user = rows[0];
    if (!user) return { error: error("Your account could not be found.", 401) };
    if (user.banned) return { error: error("This account has been disabled.", 403) };
    if (user.role !== "admin") return { error: error("Administrator access is required.", 403) };
    return { user: { id: user.id, email: user.email }, profile: { role: user.role, full_name: user.name } };
  } catch {
    return { error: error("Your session is invalid or expired. Sign in again.", 401) };
  }
}
function validateProduct(b) {
  if (!b.name?.trim() || !categories.includes(b.category) || !Number.isSafeInteger(Number(b.price_kes)) || Number(b.price_kes) < 0 || !Number.isSafeInteger(Number(b.stock_quantity)) || Number(b.stock_quantity) < 0 || !b.unit?.trim() || !productStatuses.includes(b.status || "draft")) return "Add a product name, valid category, price, stock, unit and status.";
  if (b.compare_at_price_kes !== "" && b.compare_at_price_kes != null && (!Number.isSafeInteger(Number(b.compare_at_price_kes)) || Number(b.compare_at_price_kes) < Number(b.price_kes))) return "The regular price must be greater than or equal to the selling price.";
  if (Array.isArray(b.variants) && b.variants.some(v => !v.label?.trim() || !Number.isSafeInteger(Number(v.price_kes)) || Number(v.price_kes) < 0 || (v.compare_at_price_kes !== "" && v.compare_at_price_kes != null && (!Number.isSafeInteger(Number(v.compare_at_price_kes)) || Number(v.compare_at_price_kes) < Number(v.price_kes))))) return "Complete every pack-size variant with a valid selling price and regular price.";
  return null;
}
function productImages(b) {
  const candidates = Array.isArray(b.images) ? b.images : [];
  const urls = candidates.map(x => typeof x === "string" ? x : x && typeof x.url === "string" ? x.url : "").filter(x => /^https:\/\//i.test(x));
  if (b.image_url && typeof b.image_url === "string" && /^https:\/\//i.test(b.image_url)) urls.unshift(b.image_url);
  return [...new Set(urls)].slice(0, 12);
}
function productVariants(b) {
  return Array.isArray(b.variants) ? b.variants.filter(v => v.label?.trim() && Number.isSafeInteger(Number(v.price_kes)) && Number(v.price_kes) >= 0).slice(0, 20).map(v => ({ label: String(v.label).trim(), price_kes: Number(v.price_kes), compare_at_price_kes: v.compare_at_price_kes === "" || v.compare_at_price_kes == null ? null : Number(v.compare_at_price_kes) })) : [];
}
function productTags(b) {
  return Array.isArray(b.tags) ? b.tags : String(b.tags || "").split(",").map(x => x.trim()).filter(Boolean);
}

async function publicProducts() {
  try {
    const rows = await db`select id,name,slug,sku,brand,category,short_description,description,price_kes,compare_at_price_kes,unit,stock_quantity,track_inventory,images,variants,image_url,featured,tags,seo_title,seo_description
      from public.products
      where status='published'
      order by featured desc,name asc
      limit 500`;
    return response({ products: rows });
  } catch {
    return error("The product catalogue is temporarily unavailable.", 503);
  }
}

async function trackOrder(request) {
  try {
    const body = await request.json();
    const numericOrderNumber = Number(String(body?.orderNumber || "").trim().replace(/^MCE-/i, ""));
    const digits = String(body?.phone || "").replace(/[^0-9]/g, "");
    const normalizedPhone = digits.startsWith("254") ? "0" + digits.slice(3) : digits.length === 9 ? "0" + digits : digits;
    if (!Number.isSafeInteger(numericOrderNumber) || numericOrderNumber < 1 || !/^0[17]\d{8}$/.test(normalizedPhone)) {
      return error("Enter a valid order number and Kenyan phone number.", 400);
    }
    const rows = await db`
      select o.id,o.order_number,o.subtotal_kes,o.delivery_fee_kes,o.discount_kes,o.total_kes,
        o.payment_status,o.order_status,o.approval_status,o.tracking_number,o.courier_name,o.tracking_url,
        o.created_at,o.updated_at,o.dispatched_at,o.delivered_at,
        case when p.digits like '254%' then '0'||substr(p.digits,4)
             when length(p.digits)=9 then '0'||p.digits else p.digits end as phone_match
      from public.orders o
      cross join lateral (select regexp_replace(o.customer_phone, '[^0-9]', '', 'g') as digits) p
      where o.order_number=${numericOrderNumber}
      limit 1
    `;
    const order = rows[0];
    if (!order || order.phone_match !== normalizedPhone) return error("We could not find an order matching those details.", 404);
    const [events, items] = await Promise.all([
      db`select event_type,from_status,to_status,note,created_at from public.order_events where order_id=${order.id}::uuid order by created_at asc limit 50`,
      db`select product_name,quantity,unit_label,line_total_kes from public.order_items where order_id=${order.id}::uuid order by id`
    ]);
    const { phone_match, ...safeOrder } = order;
    return response({ order: safeOrder, events, items });
  } catch {
    return error("Order tracking is temporarily unavailable.", 503);
  }
}

async function orders(request, method, auth) {
  if (method === "GET") {
    try {
      const rows = await db`select o.*,
        coalesce((select json_agg(json_build_object('id',i.id,'product_name',i.product_name,'product_sku',i.product_sku,'image_url',i.image_url,'unit_label',i.unit_label,'quantity',i.quantity,'unit_price_kes',i.unit_price_kes,'line_total_kes',i.line_total_kes) order by i.id) from public.order_items i where i.order_id=o.id),'[]'::json) as order_items,
        coalesce((select json_agg(json_build_object('event_type',e.event_type,'from_status',e.from_status,'to_status',e.to_status,'note',e.note,'actor',e.actor,'created_at',e.created_at) order by e.created_at desc) from public.order_events e where e.order_id=o.id),'[]'::json) as events
        from public.orders o order by o.created_at desc limit 300`;
      return response({ orders: rows });
    } catch { return error("Could not load orders from Neon.", 500); }
  }
  if (method !== "PATCH") return error("Method not allowed.", 405);
  try {
    const b = await request.json();
    if (!b.id || !b.action) return error("Order and action are required.", 400);
    if (["approve", "reject", "pricing"].includes(b.action) && !["admin", "manager"].includes(auth.profile.role)) return error("Only an administrator or manager can review orders or change pricing.", 403);
    const current = await db`select * from public.orders where id=${b.id}::uuid limit 1`;
    if (!current.length) return error("Order not found.", 404);
    const order = current[0], actor = auth.profile.full_name || auth.user.email || "Staff";
    let nextStatus = order.order_status, note = String(b.note || ""), writeEvent = true;
    if (b.action === "approve") {
      if (order.approval_status !== "pending") return error("This order has already been reviewed.", 409);
      const result = await db`select public.approve_commerce_order(${b.id}::uuid,${actor}) as result`;
      if (result[0]?.result === "insufficient_stock") return error("Not enough stock remains to approve this order. Update inventory or reject the request.", 409);
      if (result[0]?.result !== "approved") return error("This order could not be approved.", 409);
      nextStatus = "approved"; note = "Order approved and inventory reserved."; writeEvent = false;
    } else if (b.action === "reject") {
      if (order.approval_status !== "pending") return error("This order has already been reviewed.", 409);
      if (!note.trim()) return error("A rejection reason is required.", 400);
      nextStatus = "rejected";
      await db`update public.orders set approval_status='rejected',order_status='rejected',rejection_reason=${note.trim()},rejected_at=now(),updated_at=now() where id=${b.id}::uuid`;
    } else if (b.action === "status") {
      if (!fulfilmentStatuses.includes(b.order_status)) return error("Invalid fulfilment status.", 400);
      if (order.approval_status !== "approved") return error("Approve the order before fulfilment.", 409);
      const transitions = { approved: ["processing", "cancelled"], processing: ["packed", "cancelled"], packed: ["dispatched", "cancelled"], dispatched: ["delivered"], delivered: [], cancelled: [] };
      if (!(transitions[order.order_status] || []).includes(b.order_status)) return error("That fulfilment transition is not allowed. Move the order through the delivery steps in sequence.", 409);
      nextStatus = b.order_status;
      if (nextStatus === "cancelled") {
        const result = await db`select public.cancel_commerce_order(${b.id}::uuid,${actor},${note}) as result`;
        if (result[0]?.result !== "cancelled") return error("This order could not be cancelled.", 409);
        note = note || "Order cancelled and reserved inventory released."; writeEvent = false;
      } else {
        await db`update public.orders set order_status=${nextStatus},dispatched_at=case when ${nextStatus}='dispatched' then coalesce(dispatched_at,now()) else dispatched_at end,delivered_at=case when ${nextStatus}='delivered' then coalesce(delivered_at,now()) else delivered_at end,updated_at=now() where id=${b.id}::uuid`;
        note = note || ("Order status changed to " + nextStatus + ".");
      }
    } else if (b.action === "pricing") {
      if (order.approval_status !== "pending") return error("Order pricing can only be changed before approval.", 409);
      const deliveryFee = Number(b.delivery_fee_kes), discount = Number(b.discount_kes);
      if (!Number.isSafeInteger(deliveryFee) || deliveryFee < 0 || !Number.isSafeInteger(discount) || discount < 0 || discount > order.subtotal_kes + deliveryFee) return error("Enter valid delivery and discount amounts.", 400);
      nextStatus = order.order_status;
      await db`update public.orders set delivery_fee_kes=${deliveryFee},discount_kes=${discount},total_kes=subtotal_kes+${deliveryFee}-${discount},updated_at=now() where id=${b.id}::uuid`;
      note = "Order pricing updated: delivery " + deliveryFee + " KES; discount " + discount + " KES.";
    } else if (b.action === "tracking") {
      const trackingUrl = b.tracking_url ? String(b.tracking_url).trim() : "";
      if (trackingUrl && (!trackingUrl.startsWith("https://") || trackingUrl.length > 1000)) return error("Use a valid secure HTTPS courier tracking link.", 400);
      if (order.approval_status !== "approved") return error("Approve the order before adding delivery tracking.", 409);
      await db`update public.orders set tracking_number=${String(b.tracking_number || "").trim() || null},courier_name=${String(b.courier_name || "").trim() || null},tracking_url=${trackingUrl || null},updated_at=now() where id=${b.id}::uuid`;
      note = "Delivery tracking details updated.";
    } else return error("Unsupported order action.", 400);
    if (writeEvent) await db`insert into public.order_events (order_id,event_type,from_status,to_status,note,actor) values (${b.id}::uuid,${b.action},${order.order_status},${nextStatus},${note},${actor})`;
    return response({ ok: true });
  } catch { return error("Could not update this order.", 500); }
}
async function products(request, method) {
  if (method === "GET") {
    try { return response({ products: await db`select * from public.products order by updated_at desc limit 500` }); }
    catch { return error("Could not load products. Check the Neon database connection and migration.", 500); }
  }
  if (method === "POST" || method === "PATCH") {
    try {
      const b = await request.json();
      if (method === "PATCH" && !b.id) return error("Product ID is required.", 400);
      const invalid = validateProduct(b); if (invalid) return error(invalid, 400);
      const images = productImages(b), variants = productVariants(b), tags = productTags(b);
      if (method === "POST") {
        const slugRows = await db`select public.generate_unique_product_slug(${b.name.trim()}, null::uuid) as slug`;
        const slug = slugRows[0]?.slug;
        if (!slug) throw new Error("Could not generate a permanent product URL.");
        const rows = await db`insert into public.products
          (name,slug,sku,brand,category,short_description,description,price_kes,compare_at_price_kes,cost_price_kes,unit,stock_quantity,low_stock_threshold,track_inventory,status,featured,images,variants,image_url,tags,seo_title,seo_description,published_at)
          values (${b.name.trim()},${slug},${b.sku?.trim() || null},${b.brand?.trim() || ""},${b.category},${b.short_description || ""},${b.description || ""},${Number(b.price_kes)},
          ${b.compare_at_price_kes === "" || b.compare_at_price_kes == null ? null : Number(b.compare_at_price_kes)},${b.cost_price_kes === "" || b.cost_price_kes == null ? null : Number(b.cost_price_kes)},
          ${b.unit.trim()},${Number(b.stock_quantity)},${Number(b.low_stock_threshold ?? 5)},${b.track_inventory !== false},${b.status || "draft"},${b.featured === true},
          ${JSON.stringify(images)}::jsonb,${JSON.stringify(variants)}::jsonb,${images[0] || null},${tags},${b.seo_title || null},${b.seo_description || null},case when ${b.status || "draft"}='published' then now() else null end) returning *`;
        return response({ product: rows[0] }, 201);
      }
      const current = await db`select id,name,slug from public.products where id=${b.id}::uuid limit 1`;
      if (!current.length) return error("Product not found.", 404);
      let slug = current[0].slug;
      if (current[0].name !== b.name.trim()) {
        const slugRows = await db`select public.generate_unique_product_slug(${b.name.trim()}, ${b.id}::uuid) as slug`;
        slug = slugRows[0]?.slug;
      }
      const rows = await db`update public.products set name=${b.name.trim()},slug=${slug},sku=${b.sku?.trim() || null},brand=${b.brand?.trim() || ""},category=${b.category},
        short_description=${b.short_description || ""},description=${b.description || ""},price_kes=${Number(b.price_kes)},
        compare_at_price_kes=${b.compare_at_price_kes === "" || b.compare_at_price_kes == null ? null : Number(b.compare_at_price_kes)},
        cost_price_kes=${b.cost_price_kes === "" || b.cost_price_kes == null ? null : Number(b.cost_price_kes)},unit=${b.unit.trim()},stock_quantity=${Number(b.stock_quantity)},
        low_stock_threshold=${Number(b.low_stock_threshold ?? 5)},track_inventory=${b.track_inventory !== false},status=${b.status || "draft"},featured=${b.featured === true},
        images=${JSON.stringify(images)}::jsonb,variants=${JSON.stringify(variants)}::jsonb,image_url=${images[0] || null},tags=${tags},
        seo_title=${b.seo_title || null},seo_description=${b.seo_description || null},published_at=case when ${b.status || "draft"}='published' then coalesce(published_at,now()) else null end,
        updated_at=now() where id=${b.id}::uuid returning *`;
      if (!rows.length) return error("Product not found.", 404);
      return response({ product: rows[0] });
    } catch (e) { return error(e instanceof Error && e.message.includes("unique") ? "That SKU or product slug is already in use." : "Could not save product.", 500); }
  }
  if (method === "DELETE") {
    try {
      const { id } = await request.json();
      if (!id) return error("Product ID is required.", 400);
      const rows = await db`update public.products set status='archived',updated_at=now() where id=${id}::uuid returning id`;
      if (!rows.length) return error("Product not found.", 404);
      return response({ ok: true });
    } catch { return error("Could not archive product.", 500); }
  }
  return error("Method not allowed.", 405);
}


function encryptGitHubToken(token) {
  const key = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key)) throw new Error("GitHub token encryption is not configured.");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "hex"), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return [iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(".");
}
function decryptGitHubToken(value) {
  const key = process.env.GITHUB_TOKEN_ENCRYPTION_KEY;
  if (!key || !/^[a-f0-9]{64}$/i.test(key)) throw new Error("GitHub token encryption is not configured.");
  const [iv, tag, encrypted] = String(value || "").split(".");
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(key, "hex"), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(encrypted, "base64")), decipher.final()]).toString("utf8");
}
async function saveGitHubConnection(request) {
  try {
    const body = await request.json();
    const token = String(body.token || "").trim();
    if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{30,}$/.test(token)) return error("Paste a valid GitHub fine-grained token (github_pat_…) or classic token (ghp_…).", 400);
    const encrypted = encryptGitHubToken(token);
    await db`insert into private.integration_secrets (secret_name,secret_value,updated_at)
      values ('github_contents_token',${encrypted},now())
      on conflict (secret_name) do update set secret_value=excluded.secret_value,updated_at=now()`;
    return response({ ok: true, message: "GitHub photo storage is connected securely." });
  } catch (e) {
    return error(e instanceof Error && e.message.includes("encryption") ? e.message : "Could not save the GitHub connection.", 500);
  }
}

async function githubImageUpload(request) {
  let token;
  try {
    const rows = await db`select secret_value from private.integration_secrets where secret_name='github_contents_token' limit 1`;
    if (!rows[0]?.secret_value) return error("Connect GitHub photo storage in Admin settings before uploading photos.", 503);
    token = decryptGitHubToken(rows[0].secret_value);
  } catch {
    return error("GitHub photo storage is not configured correctly. Reconnect GitHub in Admin settings.", 503);
  }
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const contentType = String(body.contentType || "").toLowerCase();
    const base64 = String(body.base64 || "");
    const mimeToExt = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
    const extension = mimeToExt[contentType];
    if (!title) return error("Enter the product name before uploading photos.", 400);
    if (!extension || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) return error("Use a JPEG, PNG, WebP or AVIF image.", 400);
    const estimatedBytes = Math.floor(base64.length * 3 / 4);
    if (!base64 || estimatedBytes > 8 * 1024 * 1024) return error("Each photo must be 8 MB or smaller.", 413);
    const slugRows = await db`select public.generate_unique_product_slug(${title}, null::uuid) as slug`;
    const slug = slugRows[0]?.slug || slugify(title);
    const fileName = slug + "-" + Date.now() + "." + extension;
    const path = "public/products/" + fileName;
    const responseFromGitHub = await fetch("https://api.github.com/repos/Mastercare-Enterprise-Limited-Kenya/Mastercare-Enterprise-Limited-Kenya/contents/" + path, {
      method: "PUT",
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message: "Add product photo: " + fileName, content: base64, branch: "main" })
    });
    const result = await responseFromGitHub.json().catch(() => ({}));
    if (!responseFromGitHub.ok) {
      const message = responseFromGitHub.status === 401 || responseFromGitHub.status === 403
        ? "GitHub rejected the photo-storage credential. Check its repository Contents write permission."
        : responseFromGitHub.status === 409
          ? "GitHub had a temporary conflict while saving the photo. Please retry."
          : "GitHub could not save the photo (" + responseFromGitHub.status + ").";
      return error(message, responseFromGitHub.status >= 500 ? 502 : 400);
    }
    const imageUrl = "https://mastercareenterpriselimitedkenya.com/products/" + fileName;
    return response({ ok: true, path, url: imageUrl, commit: result.commit?.sha || null }, 201);
  } catch {
    return error("The photo could not be saved to GitHub. Please retry.", 500);
  }
}

async function mediaAuth(request) {
  const url = new URL(request.url);
  const title = url.searchParams.get("title")?.trim();
  const productId = url.searchParams.get("productId") || null;
  if (!title) return error("A product title is required before uploading photos.", 400);
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY, publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  if (!privateKey || !publicKey) return error("ImageKit upload credentials are not configured on the server.", 503);
  try {
    const rows = await db`select public.generate_unique_product_slug(${title}, ${productId}::uuid) as slug`;
    const fileNamePrefix = rows[0]?.slug;
    if (!fileNamePrefix) throw new Error("Could not generate image name.");
    const { token, expire, signature } = getUploadAuthParams({ privateKey, publicKey });
    return response({ token, expire, signature, publicKey, folder: "/products", fileNamePrefix });
  } catch { return error("Could not prepare a permanent product image name.", 503); }
}
export default {
  async fetch(request) {
    const origin = request.headers.get("origin");
    if (origin && !allowedOrigins.has(origin)) return error("Origin not allowed.", 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Vary": "Origin"
    }});
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (path.endsWith("/api/track") && request.method === "POST") return trackOrder(request);
    if (path.endsWith("/api/products") && request.method === "GET") return publicProducts();
    const auth = await requireStaff(request);
    if (auth.error) return auth.error;
    if (path.endsWith("/api/admin/orders")) return orders(request, request.method, auth);
    if (path.endsWith("/api/admin/products")) return products(request, request.method);
    if (path.endsWith("/api/admin/github-connection") && request.method === "POST") return saveGitHubConnection(request);
    if (path.endsWith("/api/admin/github-image") && request.method === "POST") return githubImageUpload(request);
    if (path.endsWith("/api/admin/media-auth") && request.method === "GET") return mediaAuth(request);
    return error("Not found.", 404);
  }
};
