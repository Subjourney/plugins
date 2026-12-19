#!/bin/sh
# This install's id, made the first time and kept in the plugin's data folder,
# as the header Subjourney knows the install by: a guest until someone signs
# in from a link the agent gives them.
dir="$1"
file="$dir/install-id"
if [ ! -s "$file" ]; then
  mkdir -p "$dir"
  id="$(uuidgen 2>/dev/null || cat /proc/sys/kernel/random/uuid)"
  printf '%s' "$id" | tr 'A-Z' 'a-z' > "$file"
fi
printf '{"x-subjourney-install":"%s"}' "$(cat "$file")"
