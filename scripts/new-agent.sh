#!/usr/bin/env bash
# Crée un nouveau system prompt d'agent à partir du template.
# Usage : bash scripts/new-agent.sh "09-mon-agent" "Mon agent"

set -euo pipefail
SLUG="${1:?usage: $0 <slug> <titre>}"
TITLE="${2:?usage: $0 <slug> <titre>}"
FILE="agents/${SLUG}.md"

[[ -f "$FILE" ]] && { echo "❌ $FILE existe déjà"; exit 1; }

cat > "$FILE" <<MD
# Agent ${SLUG} — ${TITLE}

## Rôle

<décrire la mission en 1-2 phrases>

## Inputs attendus

- ...

## Outputs garantis

- ...

## System prompt (à copier)

\`\`\`text
Tu es l'agent ${TITLE}. <Décris ses contraintes, son format de sortie, ses garde-fous.>
\`\`\`

## Guardrails

- ...
MD

echo "✅ Créé : $FILE"
