FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node server ./server
COPY --chown=node:node client ./client
COPY --chown=node:node public ./public
COPY --chown=node:node db ./db
COPY --chown=node:node drizzle ./drizzle
COPY --chown=node:node scripts ./scripts
RUN mkdir -p /var/lib/smartnews && chown node:node /var/lib/smartnews
USER node
ENV HOST=0.0.0.0 PORT=4173 DATA_DIR=/var/lib/smartnews
VOLUME /var/lib/smartnews
EXPOSE 4173
CMD ["node","server/local.mjs"]

