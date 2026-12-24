# The mandir website as one small container for Google Cloud Run.
# Build: docker build -t triveni-site .   Run: docker run -p 8080:8080 --env-file .env.local triveni-site

FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1 BUILD_STANDALONE=1
# Public values the pages need at build time (secrets are added at run time, never baked in).
ARG BETTER_AUTH_URL=https://bramptontrivenimandir.com
ARG NEXT_PUBLIC_CF_BEACON_TOKEN=
ENV BETTER_AUTH_URL=$BETTER_AUTH_URL NEXT_PUBLIC_CF_BEACON_TOKEN=$NEXT_PUBLIC_CF_BEACON_TOKEN
# Pages that read the database are built at request time, so the build only needs the address.
RUN --mount=type=secret,id=database_url,required=false \
    DATABASE_URL="$(cat /run/secrets/database_url 2>/dev/null)" npm run build

FROM node:22-slim AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=8080 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 8080
CMD ["node", "server.js"]
