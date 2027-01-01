#!/bin/sh
# Prints the exact difference between each original script and its copy in fixed/.
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
for f in Yech_v3.pine Yech_NQ.pine Yech_Gann.pine; do
  a="$root/scripts/$f"; b="$here/../fixed/$f"
  echo "=== $f: $(diff "$a" "$b" | grep -c '^>') lines added, $(diff "$a" "$b" | grep -c '^<') lines removed ==="
  diff "$a" "$b"
  echo
done
exit 0
