FROM node:22-bookworm-slim AS client
WORKDIR /app/web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY index.js db.js ./
COPY middleware/ middleware/
COPY routes/ routes/
COPY utils/ utils/
COPY web/package.json web/options.js web/
COPY web/server/catalog.js web/server/
COPY --from=client /app/web/dist/client web/dist/client
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","index.js"]
