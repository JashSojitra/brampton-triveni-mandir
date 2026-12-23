var __defProp = Object.defineProperty;
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateAdd = (obj, member, value) => member.has(obj) ? __typeError("Cannot add the same private member more than once") : member instanceof WeakSet ? member.add(obj) : member.set(obj, value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// node_modules/@opennextjs/cloudflare/dist/api/cloudflare-context.js
var cloudflareContextSymbol = /* @__PURE__ */ Symbol.for("__cloudflare-context__");
function getCloudflareContext(options = { async: false }) {
  return options.async ? getCloudflareContextAsync() : getCloudflareContextSync();
}
function getCloudflareContextFromGlobalScope() {
  const global = globalThis;
  return global[cloudflareContextSymbol];
}
function inSSG() {
  const global = globalThis;
  return global.__NEXT_DATA__?.nextExport === true;
}
function getCloudflareContextSync() {
  const cloudflareContext = getCloudflareContextFromGlobalScope();
  if (cloudflareContext) {
    return cloudflareContext;
  }
  if (inSSG()) {
    throw new Error(`

ERROR: \`getCloudflareContext\` has been called in sync mode in either a static route or at the top level of a non-static one, both cases are not allowed but can be solved by either:
  - make sure that the call is not at the top level and that the route is not static
  - call \`getCloudflareContext({async: true})\` to use the \`async\` mode
  - avoid calling \`getCloudflareContext\` in the route
`);
  }
  throw new Error(initOpenNextCloudflareForDevErrorMsg);
}
async function getCloudflareContextAsync() {
  const cloudflareContext = getCloudflareContextFromGlobalScope();
  if (cloudflareContext) {
    return cloudflareContext;
  }
  const inNodejsRuntime = process.env.NEXT_RUNTIME === "nodejs";
  if (inNodejsRuntime || inSSG()) {
    const cloudflareContext2 = await getCloudflareContextFromWrangler();
    addCloudflareContextToNodejsGlobal(cloudflareContext2);
    return cloudflareContext2;
  }
  throw new Error(initOpenNextCloudflareForDevErrorMsg);
}
function addCloudflareContextToNodejsGlobal(cloudflareContext) {
  const global = globalThis;
  global[cloudflareContextSymbol] = cloudflareContext;
}
async function getCloudflareContextFromWrangler(options) {
  const { getPlatformProxy } = await import(
    /* webpackIgnore: true */
    `${"__wrangler".replaceAll("_", "")}`
  );
  const environment = options?.environment ?? process.env.NEXT_DEV_WRANGLER_ENV;
  const { env, cf, ctx } = await getPlatformProxy({
    ...options,
    // The `env` passed to the fetch handler does not contain variables from `.env*` files.
    // because we invoke wrangler with `CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV`=`"false"`.
    // Initializing `envFiles` with an empty list is the equivalent for this API call.
    envFiles: [],
    environment
  });
  return {
    env,
    cf,
    ctx
  };
}
var initOpenNextCloudflareForDevErrorMsg = `

ERROR: \`getCloudflareContext\` has been called without having called \`initOpenNextCloudflareForDev\` from the Next.js config file.
You should update your Next.js config file as shown below:

   \`\`\`
   // next.config.mjs

   import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

   initOpenNextCloudflareForDev();

   const nextConfig = { ... };
   export default nextConfig;
   \`\`\`

`;

// node_modules/@opennextjs/cloudflare/dist/api/overrides/asset-resolver/index.js
var resolver = {
  name: "cloudflare-asset-resolver",
  async maybeGetAssetResult(event) {
    const { ASSETS } = getCloudflareContext().env;
    if (!ASSETS || !isUserWorkerFirst(globalThis.__ASSETS_RUN_WORKER_FIRST__, event.rawPath)) {
      return void 0;
    }
    const { method, headers } = event;
    if (method !== "GET" && method != "HEAD") {
      return void 0;
    }
    const url = new URL(event.rawPath, "https://assets.local");
    const response = await ASSETS.fetch(url, {
      headers,
      method,
      // Redirects (e.g. to the canonical encoding of the path or from `_redirects`) are returned to the client
      // so that the middleware runs for the target.
      redirect: "manual"
    });
    if (response.status === 404) {
      await response.body?.cancel();
      return void 0;
    }
    return {
      type: "core",
      statusCode: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      body: getResponseBody(method, response),
      isBase64Encoded: false
    };
  }
};
function getResponseBody(method, response) {
  if (method === "HEAD") {
    return null;
  }
  return response.body || new ReadableStream();
}
function isUserWorkerFirst(runWorkerFirst, pathname) {
  if (!Array.isArray(runWorkerFirst)) {
    return runWorkerFirst ?? false;
  }
  let hasPositiveMatch = false;
  for (let rule of runWorkerFirst) {
    let isPositiveRule = true;
    if (rule.startsWith("!")) {
      rule = rule.slice(1);
      isPositiveRule = false;
    } else if (hasPositiveMatch) {
      continue;
    }
    const match = new RegExp(`^${rule.replace(/([[\]().*+?^$|{}\\])/g, "\\$1").replace("\\*", ".*")}$`).test(pathname);
    if (match) {
      if (isPositiveRule) {
        hasPositiveMatch = true;
      } else {
        return false;
      }
    }
  }
  return hasPositiveMatch;
}
var asset_resolver_default = resolver;

// node_modules/@opennextjs/cloudflare/dist/api/config.js
function defineCloudflareConfig(config = {}) {
  const { incrementalCache, tagCache, queue, cachePurge, enableCacheInterception = false, routePreloadingBehavior = "none" } = config;
  return {
    default: {
      override: {
        wrapper: "cloudflare-node",
        converter: "edge",
        proxyExternalRequest: "fetch",
        incrementalCache: resolveIncrementalCache(incrementalCache),
        tagCache: resolveTagCache(tagCache),
        queue: resolveQueue(queue),
        cdnInvalidation: resolveCdnInvalidation(cachePurge)
      },
      routePreloadingBehavior
    },
    // node:crypto is used to compute cache keys
    edgeExternals: ["node:crypto"],
    cloudflare: {
      useWorkerdCondition: true
    },
    dangerous: {
      enableCacheInterception
    },
    middleware: {
      external: true,
      override: {
        wrapper: "cloudflare-edge",
        converter: "edge",
        proxyExternalRequest: "fetch",
        incrementalCache: resolveIncrementalCache(incrementalCache),
        tagCache: resolveTagCache(tagCache),
        queue: resolveQueue(queue)
      },
      assetResolver: () => asset_resolver_default
    }
  };
}
function resolveIncrementalCache(value = "dummy") {
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "function" ? value : () => value;
}
function resolveTagCache(value = "dummy") {
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "function" ? value : () => value;
}
function resolveQueue(value = "dummy") {
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "function" ? value : () => value;
}
function resolveCdnInvalidation(value = "dummy") {
  if (typeof value === "string") {
    return value;
  }
  return typeof value === "function" ? value : () => value;
}

// node_modules/@opennextjs/aws/dist/utils/error.js
var IgnorableError = class extends Error {
  constructor(message) {
    super(message);
    __publicField(this, "__openNextInternal", true);
    __publicField(this, "canIgnore", true);
    __publicField(this, "logLevel", 0);
    this.name = "IgnorableError";
  }
};
function isOpenNextError(e) {
  try {
    return "__openNextInternal" in e;
  } catch {
    return false;
  }
}

// node_modules/@opennextjs/aws/dist/adapters/logger.js
function debug(...args) {
  if (globalThis.openNextDebug) {
    console.log(...args);
  }
}
function warn(...args) {
  console.warn(...args);
}
var DOWNPLAYED_ERROR_LOGS = [
  {
    clientName: "S3Client",
    commandName: "GetObjectCommand",
    errorName: "NoSuchKey"
  }
];
var isDownplayedErrorLog = (errorLog) => DOWNPLAYED_ERROR_LOGS.some((downplayedInput) => downplayedInput.clientName === errorLog?.clientName && downplayedInput.commandName === errorLog?.commandName && (downplayedInput.errorName === errorLog?.error?.name || downplayedInput.errorName === errorLog?.error?.Code));
function error(...args) {
  if (args.some((arg) => isDownplayedErrorLog(arg))) {
    return debug(...args);
  }
  if (args.some((arg) => isOpenNextError(arg))) {
    const error2 = args.find((arg) => isOpenNextError(arg));
    if (error2.logLevel < getOpenNextErrorLogLevel()) {
      return;
    }
    if (error2.logLevel === 0) {
      return console.log(...args.map((arg) => isOpenNextError(arg) ? `${arg.name}: ${arg.message}` : arg));
    }
    if (error2.logLevel === 1) {
      return warn(...args.map((arg) => isOpenNextError(arg) ? `${arg.name}: ${arg.message}` : arg));
    }
    return console.error(...args);
  }
  console.error(...args);
}
function getOpenNextErrorLogLevel() {
  const strLevel = process.env.OPEN_NEXT_ERROR_LOG_LEVEL ?? "1";
  switch (strLevel.toLowerCase()) {
    case "debug":
    case "0":
      return 0;
    case "error":
    case "2":
      return 2;
    default:
      return 1;
  }
}

// node_modules/@opennextjs/cloudflare/dist/api/overrides/internal.js
import { createHash } from "node:crypto";
var debugCache = (name, ...args) => {
  if (process.env.NEXT_PRIVATE_DEBUG_CACHE) {
    console.log(`[${name}] `, ...args);
  }
};
var FALLBACK_BUILD_ID = "no-build-id";
var DEFAULT_PREFIX = "incremental-cache";
function computeCacheKey(key, options) {
  const { cacheType = "cache", prefix = DEFAULT_PREFIX, buildId = FALLBACK_BUILD_ID } = options;
  const hash = createHash("sha256").update(key).digest("hex");
  return `${prefix}/${buildId}/${hash}.${cacheType}`.replace(/\/+/g, "/");
}
function isPurgeCacheEnabled() {
  const cdnInvalidation = globalThis.openNextConfig?.default?.override?.cdnInvalidation;
  return cdnInvalidation !== void 0 && cdnInvalidation !== "dummy";
}

// node_modules/@opennextjs/cloudflare/dist/api/overrides/incremental-cache/r2-incremental-cache.js
var NAME = "cf-r2-incremental-cache";
var BINDING_NAME = "NEXT_INC_CACHE_R2_BUCKET";
var PREFIX_ENV_NAME = "NEXT_INC_CACHE_R2_PREFIX";
var R2IncrementalCache = class {
  constructor() {
    __publicField(this, "name", NAME);
  }
  async get(key, cacheType) {
    const r2 = getCloudflareContext().env[BINDING_NAME];
    if (!r2)
      throw new IgnorableError("No R2 bucket");
    debugCache("R2IncrementalCache", `get ${key}`);
    try {
      const r2Object = await r2.get(this.getR2Key(key, cacheType));
      if (!r2Object)
        return null;
      return {
        value: await r2Object.json(),
        lastModified: r2Object.uploaded.getTime()
      };
    } catch (e) {
      error("Failed to get from cache", e);
      return null;
    }
  }
  async set(key, value, cacheType) {
    const r2 = getCloudflareContext().env[BINDING_NAME];
    if (!r2)
      throw new IgnorableError("No R2 bucket");
    debugCache("R2IncrementalCache", `set ${key}`);
    try {
      await r2.put(this.getR2Key(key, cacheType), JSON.stringify(value));
    } catch (e) {
      error("Failed to set to cache", e);
    }
  }
  async delete(key) {
    const r2 = getCloudflareContext().env[BINDING_NAME];
    if (!r2)
      throw new IgnorableError("No R2 bucket");
    debugCache("R2IncrementalCache", `delete ${key}`);
    try {
      await r2.delete(this.getR2Key(key));
    } catch (e) {
      error("Failed to delete from cache", e);
    }
  }
  getR2Key(key, cacheType) {
    return computeCacheKey(key, {
      prefix: getCloudflareContext().env[PREFIX_ENV_NAME],
      buildId: process.env.OPEN_NEXT_BUILD_ID,
      cacheType
    });
  }
};
var r2_incremental_cache_default = new R2IncrementalCache();

// node_modules/@opennextjs/aws/dist/utils/semver.js
function compareSemver(v1, operator, v2) {
  let versionDiff = 0;
  if (v1 === "latest") {
    versionDiff = 1;
  } else {
    if (/^[^\d]/.test(v1)) {
      v1 = v1.substring(1);
    }
    if (/^[^\d]/.test(v2)) {
      v2 = v2.substring(1);
    }
    const [major1, minor1 = 0, patch1 = 0] = v1.split(".").map(Number);
    const [major2, minor2 = 0, patch2 = 0] = v2.split(".").map(Number);
    if (Number.isNaN(major1) || Number.isNaN(major2)) {
      throw new Error("The major version is required.");
    }
    if (major1 !== major2) {
      versionDiff = major1 - major2;
    } else if (minor1 !== minor2) {
      versionDiff = minor1 - minor2;
    } else if (patch1 !== patch2) {
      versionDiff = patch1 - patch2;
    }
  }
  switch (operator) {
    case "=":
      return versionDiff === 0;
    case ">=":
      return versionDiff >= 0;
    case "<=":
      return versionDiff <= 0;
    case ">":
      return versionDiff > 0;
    case "<":
      return versionDiff < 0;
    default:
      throw new Error(`Unsupported operator: ${operator}`);
  }
}

// node_modules/@opennextjs/cloudflare/dist/api/overrides/incremental-cache/regional-cache.js
var ONE_MINUTE_IN_SECONDS = 60;
var THIRTY_MINUTES_IN_SECONDS = ONE_MINUTE_IN_SECONDS * 30;
var RegionalCache = class {
  constructor(store, opts) {
    __publicField(this, "store");
    __publicField(this, "opts");
    __publicField(this, "name");
    __publicField(this, "localCache");
    var _a, _b, _c, _d;
    this.store = store;
    this.opts = opts;
    this.name = this.store.name;
    const { nextVersion } = globalThis;
    if (nextVersion) {
      if (compareSemver(nextVersion, "<", "16")) {
        (_a = this.opts).shouldLazilyUpdateOnCacheHit ?? (_a.shouldLazilyUpdateOnCacheHit = this.opts.mode === "long-lived" && !isPurgeCacheEnabled());
        (_b = this.opts).bypassTagCacheOnCacheHit ?? (_b.bypassTagCacheOnCacheHit = isPurgeCacheEnabled());
      } else {
        (_c = this.opts).bypassTagCacheOnCacheHit ?? (_c.bypassTagCacheOnCacheHit = false);
        if (this.opts.bypassTagCacheOnCacheHit) {
          debugCache("RegionalCache", `bypassTagCacheOnCacheHit is not recommended for Next 16+ as it is not compatible with SWR tags. Make sure to always use \`revalidateTag\` with \`{ expire: 0 }\` if you want to bypass the tag cache.`);
        }
        (_d = this.opts).shouldLazilyUpdateOnCacheHit ?? (_d.shouldLazilyUpdateOnCacheHit = !this.opts.bypassTagCacheOnCacheHit);
        if (this.opts.shouldLazilyUpdateOnCacheHit !== this.opts.bypassTagCacheOnCacheHit) {
          debugCache("RegionalCache", `\`shouldLazilyUpdateOnCacheHit\` and \`bypassTagCacheOnCacheHit\` are mutually exclusive for Next 16+.`);
        }
      }
    }
  }
  /**
   * Reads a cache entry from the Cache API, or from the store on a miss.
   *
   * Keys without a Cache API URL (see `getCacheUrlKey`) are only read from the store.
   * The regional cache is only updated after OpenNext invokes the returned validation callback.
   * On a store read, that verdict also belongs to the wrapped store's entry.
   *
   * @param key The cache key.
   * @param cacheType The type of the cache entry.
   * @returns The cache entry, or `null` when it does not exist or the read fails.
   */
  async get(key, cacheType) {
    try {
      const inRequest = !!globalThis.__openNextAls?.getStore();
      const cache = await this.getCacheInstance();
      const urlKey = this.getCacheUrlKey(key, cacheType);
      const cachedResponse = urlKey === null ? void 0 : await cache.match(urlKey);
      if (urlKey !== null && cachedResponse) {
        debugCache("RegionalCache", `get ${key} -> cached response`);
        const responseJson = await cachedResponse.json();
        const onTagCacheResult = inRequest && this.opts.shouldLazilyUpdateOnCacheHit ? async ({ hasBeenRevalidated }) => {
          if (hasBeenRevalidated) {
            debugCache("RegionalCache", `onTagCacheResult ${key} -> evict (revalidated)`);
            await cache.delete(urlKey);
            return;
          }
          debugCache("RegionalCache", `onTagCacheResult ${key} -> lazy-update`);
          getCloudflareContext().ctx.waitUntil(this.store.get(key, cacheType).then(async (rawEntry2) => {
            const { value: value2, lastModified: lastModified2 } = rawEntry2 ?? {};
            if (value2 && typeof lastModified2 === "number") {
              await this.putToCache({ key, cacheType, entry: { value: value2, lastModified: lastModified2 } });
            }
          }));
        } : void 0;
        return {
          ...responseJson,
          shouldBypassTagCache: this.opts.bypassTagCacheOnCacheHit,
          onTagCacheResult
        };
      }
      const rawEntry = await this.store.get(key, cacheType);
      const { value, lastModified } = rawEntry ?? {};
      if (!value || typeof lastModified !== "number")
        return null;
      return {
        value,
        lastModified,
        // The entry is only stored in the regional cache once OpenNext reports that it is neither revalidated
        // nor stale. OpenNext calls this before using the entry, so it is still unmodified.
        onTagCacheResult: async (result) => {
          try {
            const { hasBeenRevalidated, isStaleFromTag, isStaleFromTime } = result;
            if (hasBeenRevalidated || isStaleFromTag || isStaleFromTime) {
              debugCache("RegionalCache", `onTagCacheResult ${key} -> skip (revalidated: ${hasBeenRevalidated}, stale from tag: ${isStaleFromTag}, stale from time: ${isStaleFromTime})`);
              return;
            }
            if (inRequest) {
              debugCache("RegionalCache", `onTagCacheResult ${key} -> put to cache`);
              getCloudflareContext().ctx.waitUntil(this.putToCache({ key, cacheType, entry: { value, lastModified } }));
            }
          } finally {
            await rawEntry?.onTagCacheResult?.(result);
          }
        }
      };
    } catch (e) {
      error("Failed to get from regional cache", e);
      return null;
    }
  }
  async set(key, value, cacheType) {
    try {
      debugCache("RegionalCache", `set ${key}`);
      await this.store.set(key, value, cacheType);
      await this.putToCache({
        key,
        cacheType,
        entry: {
          value,
          // Note: `Date.now()` returns the time of the last IO rather than the actual time.
          //       See https://developers.cloudflare.com/workers/reference/security-model/
          lastModified: Date.now()
        }
      });
    } catch (e) {
      error(`Failed to set the regional cache`, e);
    }
  }
  /**
   * Deletes a cache entry from the store and from the Cache API.
   *
   * @param key The cache key.
   */
  async delete(key) {
    debugCache("RegionalCache", `delete ${key}`);
    try {
      await this.store.delete(key);
      const urlKey = this.getCacheUrlKey(key);
      if (urlKey !== null) {
        const cache = await this.getCacheInstance();
        await cache.delete(urlKey);
      }
    } catch (e) {
      error("Failed to delete from regional cache", e);
    }
  }
  async getCacheInstance() {
    if (this.localCache)
      return this.localCache;
    this.localCache = await caches.open("incremental-cache");
    return this.localCache;
  }
  /**
   * Returns the Cache API URL of the entry for `key`.
   *
   * The key is opaque and may contain characters that are meaningful in a URL (`%`, `\`, `?`, `#`, ...).
   * Each segment is encoded so that the URL parser can not resolve the key to the URL of a different entry
   * (i.e. `x/%2e%2e/admin` or `x\..\admin` to `admin`).
   *
   * @param key The cache key.
   * @param cacheType The type of the cache entry.
   * @returns The Cache API URL, or `null` when the key contains a `.` or `..` segment that the URL parser would resolve.
   */
  getCacheUrlKey(key, cacheType) {
    const buildId = process.env.OPEN_NEXT_BUILD_ID ?? FALLBACK_BUILD_ID;
    const segments = `/${buildId}/${key}.${cacheType ?? "cache"}`.replace(/\/+/g, "/").split("/");
    if (segments.some((segment) => segment === "." || segment === "..")) {
      return null;
    }
    return `http://cache.local${segments.map(encodeURIComponent).join("/")}`;
  }
  /**
   * Stores an entry in the Cache API.
   *
   * Nothing is stored when the key has no Cache API URL (see `getCacheUrlKey`).
   *
   * @param input The key, type and entry to store.
   */
  async putToCache({ key, cacheType, entry }) {
    const urlKey = this.getCacheUrlKey(key, cacheType);
    if (urlKey === null) {
      debugCache("RegionalCache", `invalid key ${key}`);
      return;
    }
    const age = this.opts.mode === "short-lived" ? ONE_MINUTE_IN_SECONDS : entry.value.revalidate || this.opts.defaultLongLivedTtlSec || THIRTY_MINUTES_IN_SECONDS;
    const tags = getTagsFromCacheEntry(entry) ?? [key];
    const response = new Response(JSON.stringify(entry), {
      headers: new Headers({
        "cache-control": `max-age=${age}`,
        ...tags.length > 0 ? {
          "cache-tag": tags.join(",")
        } : {}
      })
    });
    const cache = await this.getCacheInstance();
    await cache.put(urlKey, response);
  }
};
function withRegionalCache(cache, opts) {
  return new RegionalCache(cache, opts);
}
function getTagsFromCacheEntry(entry) {
  if ("tags" in entry.value && entry.value.tags) {
    return entry.value.tags;
  }
  if ("meta" in entry.value && entry.value.meta && "headers" in entry.value.meta && entry.value.meta.headers) {
    const rawTags = entry.value.meta.headers["x-next-cache-tags"];
    if (typeof rawTags === "string") {
      return rawTags.split(",");
    }
  }
  if ("value" in entry.value) {
    return entry.value.tags;
  }
}

// node_modules/@opennextjs/aws/dist/core/routing/queue.js
function generateShardId(rawPath, maxConcurrency, prefix) {
  let a = cyrb128(rawPath);
  let t = a += 1831565813;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  const randomFloat = ((t ^ t >>> 14) >>> 0) / 4294967296;
  const randomInt = Math.floor(randomFloat * maxConcurrency);
  return `${prefix}-${randomInt}`;
}
function cyrb128(str) {
  let h1 = 1779033703;
  let h2 = 3144134277;
  let h3 = 1013904242;
  let h4 = 2773480762;
  for (let i = 0, k; i < str.length; i++) {
    k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ h1 >>> 18, 597399067);
  h2 = Math.imul(h4 ^ h2 >>> 22, 2869860233);
  h3 = Math.imul(h1 ^ h3 >>> 17, 951274213);
  h4 = Math.imul(h2 ^ h4 >>> 19, 2716044179);
  h1 ^= h2 ^ h3 ^ h4, h2 ^= h1, h3 ^= h1, h4 ^= h1;
  return h1 >>> 0;
}

// node_modules/@opennextjs/cloudflare/dist/api/overrides/tag-cache/do-sharded-tag-cache.js
var DEFAULT_WRITE_RETRIES = 3;
var DEFAULT_NUM_SHARDS = 4;
var NAME2 = "do-sharded-tag-cache";
var SOFT_TAG_PREFIX = "_N_T_/";
var DEFAULT_REGION = "enam";
var AVAILABLE_REGIONS = ["enam", "weur", "apac", "sam", "afr", "oc"];
var _ShardedDOTagCache_instances, fetchTagDataFromShards_fn, resolveTagData_fn;
var ShardedDOTagCache = class {
  constructor(opts = { baseShardSize: DEFAULT_NUM_SHARDS }) {
    __privateAdd(this, _ShardedDOTagCache_instances);
    __publicField(this, "opts");
    __publicField(this, "mode", "nextMode");
    __publicField(this, "name", NAME2);
    __publicField(this, "numSoftReplicas");
    __publicField(this, "numHardReplicas");
    __publicField(this, "maxWriteRetries");
    __publicField(this, "enableRegionalReplication");
    __publicField(this, "defaultRegion");
    __publicField(this, "localCache");
    this.opts = opts;
    this.numSoftReplicas = opts.shardReplication?.numberOfSoftReplicas ?? 1;
    this.numHardReplicas = opts.shardReplication?.numberOfHardReplicas ?? 1;
    this.maxWriteRetries = opts.maxWriteRetries ?? DEFAULT_WRITE_RETRIES;
    this.enableRegionalReplication = Boolean(opts.shardReplication?.regionalReplication);
    this.defaultRegion = opts.shardReplication?.regionalReplication?.defaultRegion ?? DEFAULT_REGION;
  }
  /**
   * Public API
   */
  async getLastRevalidated(tags) {
    const { isDisabled } = this.getConfig();
    if (isDisabled || tags.length === 0) {
      return 0;
    }
    try {
      const tagData = await __privateMethod(this, _ShardedDOTagCache_instances, resolveTagData_fn).call(this, tags);
      const timeMs = Math.max(0, ...[...tagData.values()].filter((d) => d != null).map((d) => d.revalidatedAt));
      debugCache("ShardedDOTagCache", `getLastRevalidated tags=${tags} -> ${timeMs}`);
      return timeMs;
    } catch (e) {
      error("Error while checking revalidation", e);
      return 0;
    }
  }
  /**
   * This function checks if the tags have been revalidated
   * It is never supposed to throw and in case of error, it will return false
   * @param tags
   * @param lastModified default to `Date.now()`
   * @returns
   */
  async hasBeenRevalidated(tags, lastModified) {
    const { isDisabled } = this.getConfig();
    if (isDisabled || tags.length === 0) {
      return false;
    }
    try {
      const now = Date.now();
      const tagData = await __privateMethod(this, _ShardedDOTagCache_instances, resolveTagData_fn).call(this, tags);
      const result = [...tagData.values()].some((data) => {
        if (data == null)
          return false;
        const { revalidatedAt, expire } = data;
        if (expire != null)
          return expire <= now && expire > (lastModified ?? 0);
        return revalidatedAt > (lastModified ?? now);
      });
      debugCache("ShardedDOTagCache", `hasBeenRevalidated tags=${tags} at=${lastModified} -> ${result}`);
      return result;
    } catch (e) {
      error("Error while checking revalidation", e);
      return false;
    }
  }
  async isStale(tags, lastModified) {
    const { isDisabled } = this.getConfig();
    if (isDisabled || tags.length === 0) {
      return false;
    }
    try {
      const now = Date.now();
      const tagData = await __privateMethod(this, _ShardedDOTagCache_instances, resolveTagData_fn).call(this, tags);
      const result = [...tagData.values()].some((data) => {
        if (data == null)
          return false;
        const { revalidatedAt, stale, expire } = data;
        const lastModifiedOrNow = lastModified ?? now;
        const isInStaleWindow = stale != null && revalidatedAt > lastModifiedOrNow && lastModifiedOrNow <= stale;
        if (!isInStaleWindow)
          return false;
        return expire == null || expire > now;
      });
      debugCache("ShardedDOTagCache", `isStale tags=${tags} at=${lastModified} -> ${result}`);
      return result;
    } catch (e) {
      error("Error while checking stale", e);
      return false;
    }
  }
  /**
   * This function writes the tags to the cache
   * Due to the way shards and regional cache are implemented, the regional cache may not be properly invalidated
   * @param tags
   * @returns
   */
  async writeTags(tags) {
    const { isDisabled } = this.getConfig();
    if (isDisabled)
      return;
    const nowMs = Date.now();
    const normalized = tags.map((tag) => typeof tag === "string" ? { tag, stale: nowMs, expire: void 0 } : { tag: tag.tag, stale: tag.stale ?? nowMs, expire: tag.expire });
    const tagStrings = normalized.map((t) => t.tag);
    debugCache("ShardedDOTagCache", `writeTags tags=${tagStrings} time=${nowMs}`);
    const tagMap = new Map(normalized.map((t) => [t.tag, t]));
    const shardedTagGroups = this.groupTagsByDO({ tags: tagStrings, generateAllReplicas: true });
    await Promise.all(shardedTagGroups.map(async ({ doId, tags: shardTags }) => {
      const shardNormalized = shardTags.map((t) => tagMap.get(t));
      await this.performWriteTagsWithRetry(doId, shardNormalized);
    }));
  }
  /**
   * The following methods are public only because they are accessed from the tests
   */
  async performWriteTagsWithRetry(doId, tags, retryNumber = 0) {
    try {
      const stub = this.getDurableObjectStub(doId);
      await stub.writeTags(tags);
      await Promise.all([this.deleteRegionalCache({ doId, tags: tags.map((t) => t.tag) })]);
    } catch (e) {
      error("Error while writing tags", e);
      if (retryNumber >= this.maxWriteRetries) {
        error("Error while writing tags, too many retries");
        await getCloudflareContext().env.NEXT_TAG_CACHE_DO_SHARDED_DLQ?.send({
          failingShardId: doId.key,
          failingTags: tags
        });
        return;
      }
      await this.performWriteTagsWithRetry(doId, tags, retryNumber + 1);
    }
  }
  getCacheUrlKey(doId, tag) {
    return `http://local.cache/shard/${doId.shardId}?tag=${encodeURIComponent(tag)}`;
  }
  async getCacheInstance() {
    if (!this.localCache && this.opts.regionalCache) {
      this.localCache = await caches.open("sharded-do-tag-cache");
    }
    return this.localCache;
  }
  /**
   * Get the last revalidation time for the tags from the regional cache
   * If the cache is not enabled, it will return an empty array
   * @returns An array of objects with the tag and the last revalidation time
   */
  async getFromRegionalCache(opts) {
    try {
      if (!this.opts.regionalCache)
        return [];
      const cache = await this.getCacheInstance();
      if (!cache)
        return [];
      const result = await Promise.all(opts.tags.map(async (tag) => {
        const cachedResponse = await cache.match(this.getCacheUrlKey(opts.doId, tag));
        if (!cachedResponse)
          return null;
        const cachedText = await cachedResponse.text();
        try {
          const parsed = JSON.parse(cachedText);
          if (typeof parsed === "number") {
            return {
              tag,
              revalidatedAt: parsed,
              stale: parsed,
              expire: null
            };
          }
          const data = parsed;
          return {
            tag,
            revalidatedAt: data.revalidatedAt ?? 0,
            stale: data.stale ?? null,
            expire: data.expire ?? null
          };
        } catch (e) {
          debugCache("Error while parsing cached value", e);
          return null;
        }
      }));
      return result.filter((item) => item !== null);
    } catch (e) {
      error("Error while fetching from regional cache", e);
      return [];
    }
  }
  async putToRegionalCache(optsKey, stub, prefetchedTagData) {
    if (!this.opts.regionalCache)
      return;
    const cache = await this.getCacheInstance();
    if (!cache)
      return;
    const tags = optsKey.tags;
    const tagData = prefetchedTagData ?? await stub.getTagData(tags);
    await Promise.all(tags.map(async (tag) => {
      let data = tagData[tag];
      if (data === void 0) {
        if (this.opts.regionalCacheDangerouslyPersistMissingTags) {
          data = { revalidatedAt: 0, stale: null, expire: null };
        } else {
          debugCache("Tag not found in tag data", { tag, optsKey });
          return;
        }
      }
      const cacheKey = this.getCacheUrlKey(optsKey.doId, tag);
      debugCache("Putting to regional cache", { cacheKey, data });
      await cache.put(cacheKey, new Response(JSON.stringify(data), {
        status: 200,
        headers: {
          "cache-control": `max-age=${this.opts.regionalCacheTtlSec ?? 5}`,
          ...tags.length > 0 ? {
            "cache-tag": tags.join(",")
          } : {}
        }
      }));
    }));
  }
  /**
   * Deletes the regional cache for the given tags
   * This is used to ensure that the cache is cleared when the tags are revalidated
   */
  async deleteRegionalCache(optsKey) {
    try {
      if (!this.opts.regionalCache)
        return;
      const cache = await this.getCacheInstance();
      if (!cache)
        return;
      await Promise.all(optsKey.tags.map(async (tag) => {
        const cacheKey = this.getCacheUrlKey(optsKey.doId, tag);
        debugCache("Deleting from regional cache", { cacheKey });
        await cache.delete(cacheKey);
      }));
    } catch (e) {
      debugCache("Error while deleting from regional cache", e);
    }
  }
  /**
   * Same tags are guaranteed to be in the same shard
   * @param tags
   * @returns An array of DO ids and tags
   */
  groupTagsByDO({ tags, generateAllReplicas = false }) {
    const softTags = this.generateDOIdArray({ tags, shardType: "soft", generateAllReplicas });
    const hardTags = this.generateDOIdArray({ tags, shardType: "hard", generateAllReplicas });
    const tagIdCollection = [...softTags, ...hardTags];
    const tagsByDOId = /* @__PURE__ */ new Map();
    for (const { doId, tag } of tagIdCollection) {
      const doIdString = doId.key;
      const tagsArray = tagsByDOId.get(doIdString)?.tags ?? [];
      tagsArray.push(tag);
      tagsByDOId.set(doIdString, {
        // We override the doId here, but it should be the same for all tags
        doId,
        tags: tagsArray
      });
    }
    const result = Array.from(tagsByDOId.values());
    return result;
  }
  getDurableObjectStub(doId) {
    const durableObject = getCloudflareContext().env.NEXT_TAG_CACHE_DO_SHARDED;
    if (!durableObject)
      throw new IgnorableError("No durable object binding for cache revalidation");
    const id = durableObject.idFromName(doId.key);
    debug("[shardedTagCache] - Accessing Durable Object : ", {
      key: doId.key,
      region: doId.region
    });
    return durableObject.get(id, { locationHint: doId.region });
  }
  /**
   * Generates a list of DO ids for the shards and replicas
   * @param tags The tags to generate shards for
   * @param shardType Whether to generate shards for soft or hard tags
   * @param generateAllShards Whether to generate all shards or only one
   * @returns An array of TagCacheDOId and tag
   */
  generateDOIdArray({ tags, shardType, generateAllReplicas = false }) {
    let replicaIndexes = [1];
    const isSoft = shardType === "soft";
    let numReplicas = 1;
    if (this.opts.shardReplication) {
      numReplicas = isSoft ? this.numSoftReplicas : this.numHardReplicas;
      replicaIndexes = generateAllReplicas ? Array.from({ length: numReplicas }, (_, i) => i + 1) : [void 0];
    }
    const regionalReplicas = replicaIndexes.flatMap((replicaId) => {
      return tags.filter((tag) => isSoft ? tag.startsWith(SOFT_TAG_PREFIX) : !tag.startsWith(SOFT_TAG_PREFIX)).map((tag) => {
        return {
          doId: new DOId({
            baseShardId: generateShardId(tag, this.opts.baseShardSize, "shard"),
            numberOfReplicas: numReplicas,
            shardType,
            replicaId
          }),
          tag
        };
      });
    });
    if (!this.enableRegionalReplication)
      return regionalReplicas;
    const regionalReplicasInAllRegions = generateAllReplicas ? regionalReplicas.flatMap(({ doId, tag }) => {
      return AVAILABLE_REGIONS.map((region) => {
        return {
          doId: new DOId({
            baseShardId: doId.options.baseShardId,
            numberOfReplicas: numReplicas,
            shardType,
            replicaId: doId.replicaId,
            region
          }),
          tag
        };
      });
    }) : regionalReplicas.map(({ doId, tag }) => {
      doId.region = this.getClosestRegion();
      return { doId, tag };
    });
    return regionalReplicasInAllRegions;
  }
  getClosestRegion() {
    const continent = getCloudflareContext().cf?.continent;
    if (!continent)
      return this.defaultRegion;
    debug("[shardedTagCache] - Continent : ", continent);
    switch (continent) {
      case "AF":
        return "afr";
      case "AS":
        return "apac";
      case "EU":
        return "weur";
      case "NA":
        return "enam";
      case "OC":
        return "oc";
      case "SA":
        return "sam";
      default:
        return this.defaultRegion;
    }
  }
  getConfig() {
    const cfEnv = getCloudflareContext().env;
    const db = cfEnv.NEXT_TAG_CACHE_DO_SHARDED;
    if (!db)
      debugCache("No Durable object found");
    const isDisabled = !!globalThis.openNextConfig.dangerous?.disableTagCache;
    return !db || isDisabled ? { isDisabled: true } : {
      isDisabled: false,
      db
    };
  }
};
_ShardedDOTagCache_instances = new WeakSet();
fetchTagDataFromShards_fn = async function(tags) {
  const result = /* @__PURE__ */ new Map();
  const shardedTagGroups = this.groupTagsByDO({ tags });
  await Promise.all(shardedTagGroups.map(async ({ doId, tags: shardTags }) => {
    const cachedValues = await this.getFromRegionalCache({ doId, tags: shardTags });
    for (const { tag, revalidatedAt, stale, expire } of cachedValues) {
      result.set(tag, { revalidatedAt, stale, expire });
    }
    const cachedTagNames = new Set(cachedValues.map(({ tag }) => tag));
    const remainingTags = shardTags.filter((tag) => !cachedTagNames.has(tag));
    if (remainingTags.length === 0)
      return;
    const stub = this.getDurableObjectStub(doId);
    const tagData = await stub.getTagData(remainingTags);
    for (const tag of remainingTags) {
      result.set(tag, tagData[tag] ?? null);
    }
    getCloudflareContext().ctx.waitUntil(this.putToRegionalCache({ doId, tags: remainingTags }, stub, tagData));
  }));
  return result;
};
resolveTagData_fn = async function(tags) {
  const store = globalThis.__openNextAls?.getStore();
  const itemsCache = store?.requestCache.getOrCreate("do-sharded:tagItems");
  const uniqueTags = [...new Set(tags)];
  if (!itemsCache) {
    return __privateMethod(this, _ShardedDOTagCache_instances, fetchTagDataFromShards_fn).call(this, uniqueTags);
  }
  const uncachedTags = uniqueTags.filter((tag) => !itemsCache.has(tag));
  if (uncachedTags.length > 0) {
    const fetching = __privateMethod(this, _ShardedDOTagCache_instances, fetchTagDataFromShards_fn).call(this, uncachedTags);
    for (const tag of uncachedTags) {
      itemsCache.set(tag, fetching.then((fetched) => fetched.get(tag) ?? null));
    }
    fetching.catch(() => {
      for (const tag of uncachedTags)
        itemsCache.delete(tag);
    });
  }
  const values = await Promise.all(uniqueTags.map((tag) => itemsCache.get(tag)));
  return new Map(uniqueTags.map((tag, i) => [tag, values[i] ?? null]));
};
var DOId = class {
  constructor(options) {
    __publicField(this, "options");
    __publicField(this, "shardId");
    __publicField(this, "replicaId");
    __publicField(this, "region");
    this.options = options;
    const { baseShardId, shardType, numberOfReplicas, replicaId, region } = options;
    this.shardId = `tag-${shardType};${baseShardId}`;
    this.replicaId = replicaId ?? this.generateRandomNumberBetween(1, numberOfReplicas);
    this.region = region;
  }
  generateRandomNumberBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }
  get key() {
    return `${this.shardId};replica-${this.replicaId}${this.region ? `;region-${this.region}` : ""}`;
  }
};
var do_sharded_tag_cache_default = (opts) => new ShardedDOTagCache(opts);

// node_modules/@opennextjs/cloudflare/dist/api/overrides/queue/do-queue.js
var do_queue_default = {
  name: "durable-queue",
  send: async (msg) => {
    const durableObject = getCloudflareContext().env.NEXT_CACHE_DO_QUEUE;
    if (!durableObject)
      throw new IgnorableError("No durable object binding for cache revalidation");
    const id = durableObject.idFromName(msg.MessageGroupId);
    const stub = durableObject.get(id);
    await stub.revalidate({
      ...msg
    });
  }
};

// open-next.config.ts
var open_next_config_default = defineCloudflareConfig({
  // built pages and cached data live in R2, with a copy at the nearest data centre
  incrementalCache: withRegionalCache(r2_incremental_cache_default, { mode: "long-lived", bypassTagCacheOnCacheHit: true }),
  // remembers when a dashboard save refreshed a tag, so every visitor sees the new content
  tagCache: do_sharded_tag_cache_default({ baseShardSize: 12 }),
  queue: do_queue_default
});
export {
  open_next_config_default as default
};
