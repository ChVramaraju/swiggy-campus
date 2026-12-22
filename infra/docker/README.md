# Docker assets

Store service-specific Dockerfiles and development container configuration here as services become executable. Root `docker-compose.yml` currently provisions local PostgreSQL and Redis only. Keep images minimal, pin base versions, run as non-root where possible and do not bake secrets into image layers.
