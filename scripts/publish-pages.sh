#!/bin/sh
# Publish the completed Vite build while preserving the deployment branch's history.
set -eu
cd "$(git rev-parse --show-toplevel)"
test -s dist/index.html || { echo 'Run npm run build first.' >&2; exit 1; }
remote=$(git remote get-url origin)
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
git -C "$stage" init -q -b gh-pages
git -C "$stage" remote add origin "$remote"
if git -C "$stage" ls-remote --exit-code --heads origin refs/heads/gh-pages > /dev/null; then
  git -C "$stage" fetch --quiet --depth=1 origin refs/heads/gh-pages
  git -C "$stage" reset --mixed --quiet FETCH_HEAD
else
  status=$?
  [ "$status" -eq 2 ] || exit "$status"
fi
cp -R dist/. "$stage/"
touch "$stage/.nojekyll"
git -C "$stage" add --all
if git -C "$stage" diff --cached --quiet; then
  echo 'The deployment branch already contains this build.'
  exit 0
fi
git -C "$stage" commit -q -m "Publish AURA from $(git rev-parse --short HEAD)"
git -C "$stage" push origin HEAD:refs/heads/gh-pages
