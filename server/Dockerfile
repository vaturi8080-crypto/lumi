# Container for the Lumi AI server, for hosts that run Docker (Railway, Fly.io, Google Cloud Run…).
# The API key is passed at run time:  docker run -e ANTHROPIC_API_KEY=... -p 8787:8787 lumi-server
FROM node:20-alpine
WORKDIR /app
COPY package.json server.js ./
ENV PORT=8787
EXPOSE 8787
USER node
CMD ["node", "server.js"]
