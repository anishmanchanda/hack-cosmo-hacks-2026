#!/bin/sh
cd "$(dirname "$0")" && node --test test/*.test.js && node test/colleges.mjs
