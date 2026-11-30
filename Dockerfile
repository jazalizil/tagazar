# Genere `tags.h` (banniere figlet) sans Node/pnpm sur la machine hote.
# La compilation C++ reste native sur la machine cible (VPS) :
#   cd apps/cli && make install TAGS_H=./tags.h
#
# Usage :
#   ./docker-gen-tags.sh <mot> [largeur]
# ou en Docker brut :
#   docker buildx build --target export --build-arg TAG=mot -o type=local,dest=. .
#   mv tags.h apps/cli/tags.h

FROM node:22-slim AS gentags
ARG TAG
ARG WIDTH=80
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
WORKDIR /repo
# Manifestes d'abord : le layer pnpm install reste en cache tant qu'ils
# ne changent pas.
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/cli/package.json apps/cli/
COPY packages/typescript-config packages/typescript-config
COPY packages/tags packages/tags
RUN corepack enable && pnpm install --frozen-lockfile
RUN pnpm --filter tags build
RUN if [ -z "$TAG" ]; then \
      echo "ERREUR: --build-arg TAG=<mot> est requis (mot de la banniere)" >&2; \
      exit 1; \
    fi && \
    node packages/tags/dist/cli.cjs -w "$WIDTH" "$TAG"

FROM scratch AS export
COPY --from=gentags /repo/packages/tags/dist/tags.h /tags.h
