#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

# Block direct .env edits (should use .env.example instead)
if [[ "$FILE_PATH" == *".env" && "$FILE_PATH" != *".env.example" ]]; then
  echo "Blocked: Cannot edit $FILE_PATH directly. Use .env.example as template." >&2
  exit 2
fi

exit 0
