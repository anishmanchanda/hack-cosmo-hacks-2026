#!/bin/sh
cd "$(dirname "$0")" && node --test test/*.test.js && node test/letters-score.mjs && node test/colleges.mjs && node test/rival.mjs
