FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY build.js catalogue.js ./
COPY src ./src
RUN node build.js && npm prune --omit=dev --no-audit --no-fund

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY server ./server
RUN mkdir -p /data && chown node:node /data
VOLUME /data
USER node
EXPOSE 8420
HEALTHCHECK --interval=30s --timeout=4s CMD wget -qO- http://127.0.0.1:8420/health || exit 1
CMD ["node", "server/server.js"]
