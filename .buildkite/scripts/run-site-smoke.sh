#!/usr/bin/env bash
# Starts Postgres inside the CI container and requests every page of the public site.
set -euo pipefail

apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq postgresql > /dev/null
service postgresql start
su postgres -c "psql -q -c \"create role smoke login password 'smoke'\" -c 'create database smoke owner smoke'"

DATABASE_URI=postgresql://smoke:smoke@localhost:5432/smoke bash apps/site/smoke/run.sh
