#!/usr/bin/env bash

read -e -p "Enter a word: " TAG

pnpm tags -w $COLUMNS $TAG
