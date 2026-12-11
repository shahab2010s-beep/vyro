FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
COPY . .
RUN npm install --omit=dev --omit=optional --no-audit --no-fund
EXPOSE 8080
CMD ["node", "server.js"]
